import {
  useEffect,
  useRef,
  useState,
} from "react";

import axios from "axios";

import {
  addDoc,
  collection,
  getDocs,
  getDoc,
  updateDoc,
  doc,
  query,
  where,
  Timestamp,
} from "firebase/firestore";

import { auth, db } from "../../firebase";

import API_BASE_URL from "../../config";

import AIRobot from "./AIRobot";
import { createNotification } from "../../services/notificationService";

const TOTAL_QUESTIONS = 10;

const DEFAULT_QUESTION =
  "Tell me about yourself.";

const ACTIVE_INTERVIEW_STORAGE_KEY =
  "edubridgeai_active_voice_interview";

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function VoiceInterviewPanel({
  university,
}) {
  // ----------------------------------------------------------
  // STATES
  // ----------------------------------------------------------

  const [supported, setSupported] =
    useState(true);

  const [listening, setListening] =
    useState(false);

  const [speaking, setSpeaking] =
    useState(false);

  const [evaluating, setEvaluating] =
    useState(false);

  const [interviewFinished, setInterviewFinished] =
    useState(false);

  const [questionNumber, setQuestionNumber] =
    useState(1);

  const [status, setStatus] =
    useState(
      "Ready to begin your interview."
    );

  const [currentQuestion, setCurrentQuestion] =
    useState(DEFAULT_QUESTION);

  const [transcript, setTranscript] =
    useState("");

  const [review, setReview] =
    useState(null);

  const [conversation, setConversation] =
    useState([]);

  const [finalSummary, setFinalSummary] =
    useState(null);

  const [savingInterview, setSavingInterview] =
    useState(false);

  const [interviewSaved, setInterviewSaved] =
    useState(false);

  const [loadingInterview, setLoadingInterview] =
    useState(true);

  const [hasActiveInterview, setHasActiveInterview] =
    useState(false);

  // ----------------------------------------------------------
  // REFS
  // ----------------------------------------------------------

  const recognitionRef =
    useRef(null);

  const silenceTimerRef =
    useRef(null);

  const evaluationTriggeredRef =
    useRef(false);

  const mountedRef =
    useRef(true);

  const transcriptRef =
    useRef("");

  const questionRef =
    useRef(DEFAULT_QUESTION);

  const questionNumberRef =
    useRef(1);

  const conversationRef =
    useRef([]);

  const interviewIdRef =
    useRef(null);

  const universityRef =
    useRef(university);

  const savingDraftRef =
    useRef(false);

  const restoringInterviewRef =
    useRef(false);

  const notificationCreatedRef =
    useRef(false);

  // ----------------------------------------------------------
  // KEEP UNIVERSITY REF UPDATED
  // ----------------------------------------------------------

  useEffect(() => {
    universityRef.current =
      university;
  }, [university]);

  // ----------------------------------------------------------
  // SYNC STATE → REFS
  // ----------------------------------------------------------

  useEffect(() => {
    questionRef.current =
      currentQuestion;
  }, [currentQuestion]);

  useEffect(() => {
    questionNumberRef.current =
      questionNumber;
  }, [questionNumber]);

  useEffect(() => {
    conversationRef.current =
      conversation;
  }, [conversation]);

  // ==========================================================
  // FIRESTORE HELPERS
  // ==========================================================

  function getInterviewCollection() {
    const user = auth.currentUser;

    if (!user) {
      return null;
    }

    return collection(
      db,
      "users",
      user.uid,
      "interviews"
    );
  }

  // ==========================================================
  // LOCAL STORAGE
  // ==========================================================

  function storeActiveInterviewId(
    interviewId
  ) {
    try {
      if (interviewId) {
        localStorage.setItem(
          ACTIVE_INTERVIEW_STORAGE_KEY,
          interviewId
        );
      }
    } catch (error) {
      console.warn(
        "Could not store active interview ID:",
        error
      );
    }
  }

  function getStoredInterviewId() {
    try {
      return localStorage.getItem(
        ACTIVE_INTERVIEW_STORAGE_KEY
      );
    } catch (error) {
      console.warn(
        "Could not read active interview ID:",
        error
      );

      return null;
    }
  }

  function clearStoredInterviewId() {
    try {
      localStorage.removeItem(
        ACTIVE_INTERVIEW_STORAGE_KEY
      );
    } catch (error) {
      console.warn(
        "Could not clear active interview ID:",
        error
      );
    }
  }

  // ==========================================================
  // CREATE INTERVIEW SESSION
  // ==========================================================

  async function createInterviewSession() {
    const user = auth.currentUser;

    if (!user) {
      throw new Error(
        "Please sign in before starting an interview."
      );
    }

    if (interviewIdRef.current) {
      return interviewIdRef.current;
    }

    const interviewCollection =
      getInterviewCollection();

    if (!interviewCollection) {
      throw new Error(
        "Interview storage is unavailable."
      );
    }

    const now = Timestamp.now();

    const interviewData = {
      university:
        universityRef.current ||
        "General College Interview",

      status: "in_progress",

      currentQuestion:
        DEFAULT_QUESTION,

      questionNumber: 1,

      totalQuestions:
        TOTAL_QUESTIONS,

      questionsAnswered: 0,

      conversation: [],

      finalSummary: null,

      overallScore: 0,
      confidence: 0,
      clarity: 0,
      authenticity: 0,
      leadership: 0,
      communication: 0,

      strengths: [],
      weaknesses: [],

      feedback: "",
      recommendation: "",
      readiness: "",

      strongestAreas: [],
      improvementAreas: [],
      overallFeedback: "",
      finalRecommendation: "",
      interviewReadiness: "",
      actionItems: [],
      nextSteps: [],

      createdAt: now,
      updatedAt: now,
    };

    const interviewDoc =
      await addDoc(
        interviewCollection,
        interviewData
      );

    interviewIdRef.current =
      interviewDoc.id;

    storeActiveInterviewId(
      interviewDoc.id
    );

    setHasActiveInterview(true);

    return interviewDoc.id;
  }

  // ==========================================================
  // SAVE INTERVIEW DRAFT
  // ==========================================================

  async function saveInterviewDraft({
    completedConversation,
    nextQuestion,
    nextQuestionNumber,
    latestReview = null,
  }) {
    const user = auth.currentUser;

    if (
      !user ||
      !interviewIdRef.current
    ) {
      return;
    }

    if (savingDraftRef.current) {
      return;
    }

    savingDraftRef.current = true;

    try {
      const interviewRef =
        doc(
          db,
          "users",
          user.uid,
          "interviews",
          interviewIdRef.current
        );

      const now = Timestamp.now();

      const latestReviewData =
        latestReview || {};

      await updateDoc(
        interviewRef,
        {
          university:
            universityRef.current ||
            "General College Interview",

          status: "in_progress",

          currentQuestion:
            nextQuestion ||
            questionRef.current,

          questionNumber:
            nextQuestionNumber ||
            questionNumberRef.current,

          totalQuestions:
            TOTAL_QUESTIONS,

          questionsAnswered:
            completedConversation.length,

          conversation:
            completedConversation,

          lastReview:
            latestReviewData,

          updatedAt: now,
        }
      );
    } catch (error) {
      console.error(
        "Failed to save interview draft:",
        error
      );
    } finally {
      savingDraftRef.current = false;
    }
  }

  // ==========================================================
  // SAVE FINAL INTERVIEW
  // ==========================================================

  async function saveInterview(
    completedConversation,
    summary
  ) {
    const user =
      auth.currentUser;

    if (
      !user ||
      !interviewIdRef.current
    ) {
      console.warn(
        "Cannot save final interview: missing user or interview ID."
      );

      return;
    }

    if (interviewSaved) {
      return;
    }

    try {
      setSavingInterview(true);

      const interviewRef =
        doc(
          db,
          "users",
          user.uid,
          "interviews",
          interviewIdRef.current
        );

      const safeSummary =
        summary || {};

      const now =
        Timestamp.now();

      // --------------------------------------------------------
      // BACKEND CURRENT FIELD NAMES
      // --------------------------------------------------------

      const overallFeedback =
        safeSummary.overallFeedback ||
        safeSummary.feedback ||
        "";

      const finalRecommendation =
        safeSummary.finalRecommendation ||
        safeSummary.recommendation ||
        "";

      const interviewReadiness =
        safeSummary.interviewReadiness ||
        safeSummary.readiness ||
        "";

      const strongestAreas =
        Array.isArray(
          safeSummary.strongestAreas
        )
          ? safeSummary.strongestAreas
          : Array.isArray(
              safeSummary.strengths
            )
          ? safeSummary.strengths
          : [];

      const improvementAreas =
        Array.isArray(
          safeSummary.improvementAreas
        )
          ? safeSummary.improvementAreas
          : Array.isArray(
              safeSummary.weaknesses
            )
          ? safeSummary.weaknesses
          : [];

      const actionItems =
        Array.isArray(
          safeSummary.actionItems
        )
          ? safeSummary.actionItems
          : [];

      const nextSteps =
        Array.isArray(
          safeSummary.nextSteps
        )
          ? safeSummary.nextSteps
          : [];

      // --------------------------------------------------------
      // SAVE BOTH NEW + LEGACY FIELD NAMES
      // --------------------------------------------------------
      // This keeps compatibility with existing history UI
      // while also storing the newer backend structure.

      const interviewData = {
        university:
          universityRef.current ||
          "General College Interview",

        status: "completed",

        questionNumber:
          TOTAL_QUESTIONS,

        totalQuestions:
          TOTAL_QUESTIONS,

        questionsAnswered:
          completedConversation.length,

        conversation:
          completedConversation,

        finalSummary:
          safeSummary,

        overallScore:
          Number(
            safeSummary.overallScore
          ) || 0,

        confidence:
          Number(
            safeSummary.confidence
          ) || 0,

        clarity:
          Number(
            safeSummary.clarity
          ) || 0,

        authenticity:
          Number(
            safeSummary.authenticity
          ) || 0,

        leadership:
          Number(
            safeSummary.leadership
          ) || 0,

        communication:
          Number(
            safeSummary.communication
          ) || 0,

        // Current backend structure
        strongestAreas,

        improvementAreas,

        overallFeedback,

        finalRecommendation,

        interviewReadiness,

        actionItems,

        nextSteps,

        // Existing frontend/history compatibility
        strengths:
          strongestAreas,

        weaknesses:
          improvementAreas,

        feedback:
          overallFeedback,

        recommendation:
          finalRecommendation,

        readiness:
          interviewReadiness,

        updatedAt: now,

        completedAt: now,
      };

      await updateDoc(
        interviewRef,
        interviewData
      );

      if (mountedRef.current) {
        setInterviewSaved(true);
      }

      clearStoredInterviewId();

      setHasActiveInterview(false);
    } catch (error) {
      console.error(
        "Failed to save final interview:",
        error
      );

      if (mountedRef.current) {
        setStatus(
          "⚠️ Interview completed, but saving the final report failed. Please try again."
        );
      }
    } finally {
      if (mountedRef.current) {
        setSavingInterview(false);
      }
    }
  }

  // ==========================================================
  // RESTORE INTERVIEW
  // ==========================================================

  async function restoreInterview() {
    const user =
      auth.currentUser;

    if (!user) {
      setLoadingInterview(false);
      return;
    }

    if (restoringInterviewRef.current) {
      return;
    }

    restoringInterviewRef.current =
      true;

    try {
      let interviewDocument =
        null;

      // --------------------------------------------------------
      // FIRST: LOCAL STORAGE
      // --------------------------------------------------------

      const storedId =
        getStoredInterviewId();

      if (storedId) {
        try {
          const storedRef =
            doc(
              db,
              "users",
              user.uid,
              "interviews",
              storedId
            );

          const storedSnapshot =
            await getDoc(storedRef);

          if (
            storedSnapshot.exists()
          ) {
            const data =
              storedSnapshot.data();

            if (
              data.status ===
              "in_progress"
            ) {
              interviewDocument = {
                id: storedSnapshot.id,
                data,
              };
            }
          }
        } catch (error) {
          console.warn(
            "Stored interview could not be restored:",
            error
          );
        }
      }

      // --------------------------------------------------------
      // SECOND: FIRESTORE FALLBACK
      // --------------------------------------------------------

      if (!interviewDocument) {
        const interviewsRef =
          collection(
            db,
            "users",
            user.uid,
            "interviews"
          );

        const activeQuery =
          query(
            interviewsRef,
            where(
              "status",
              "==",
              "in_progress"
            )
          );

        const snapshot =
          await getDocs(
            activeQuery
          );

        if (!snapshot.empty) {
          const documents =
            snapshot.docs
              .map((item) => ({
                id: item.id,
                data: item.data(),
              }))
              .filter((item) => {
                if (
                  !universityRef.current
                ) {
                  return true;
                }

                return (
                  item.data.university ===
                  universityRef.current
                );
              });

          if (documents.length) {
            documents.sort(
              (a, b) => {
                const aTime =
                  a.data.updatedAt
                    ?.toMillis?.() || 0;

                const bTime =
                  b.data.updatedAt
                    ?.toMillis?.() || 0;

                return bTime - aTime;
              }
            );

            interviewDocument =
              documents[0];
          }
        }
      }

      // --------------------------------------------------------
      // NOTHING TO RESTORE
      // --------------------------------------------------------

      if (!interviewDocument) {
        setLoadingInterview(false);
        return;
      }

      // --------------------------------------------------------
      // RESTORE
      // --------------------------------------------------------

      const {
        id,
        data,
      } = interviewDocument;

      interviewIdRef.current =
        id;

      storeActiveInterviewId(id);

      setHasActiveInterview(true);

      const restoredConversation =
        Array.isArray(
          data.conversation
        )
          ? data.conversation
          : [];

      const restoredQuestionNumber =
        Math.min(
          Math.max(
            Number(
              data.questionNumber
            ) || 1,
            1
          ),
          TOTAL_QUESTIONS
        );

      const restoredQuestion =
        data.currentQuestion ||
        DEFAULT_QUESTION;

      conversationRef.current =
        restoredConversation;

      questionNumberRef.current =
        restoredQuestionNumber;

      questionRef.current =
        restoredQuestion;

      setConversation(
        restoredConversation
      );

      setQuestionNumber(
        restoredQuestionNumber
      );

      setCurrentQuestion(
        restoredQuestion
      );

      if (
        data.lastReview
      ) {
        setReview(
          data.lastReview
        );
      }

      if (
        data.finalSummary
      ) {
        setFinalSummary(
          data.finalSummary
        );
      }

      setInterviewFinished(
        data.status ===
          "completed"
      );

      if (
        data.status ===
        "in_progress"
      ) {
        setStatus(
          `Interview restored. You can continue from question ${restoredQuestionNumber}.`
        );
      } else {
        setStatus(
          "Interview completed."
        );
      }
    } catch (error) {
      console.error(
        "Failed to restore interview:",
        error
      );

      setStatus(
        "⚠️ We could not restore your previous interview."
      );
    } finally {
      restoringInterviewRef.current =
        false;

      if (mountedRef.current) {
        setLoadingInterview(false);
      }
    }
  }

  // ==========================================================
  // RESTORE ON MOUNT
  // ==========================================================

  useEffect(() => {
    mountedRef.current = true;

    restoreInterview();

    return () => {
      mountedRef.current = false;

      clearTimeout(
        silenceTimerRef.current
      );

      try {
        recognitionRef.current?.stop();
      } catch (error) {
        console.warn(
          "Recognition cleanup:",
          error
        );
      }

      if (
        window.speechSynthesis
      ) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ==========================================================
  // TEXT TO SPEECH
  // ==========================================================

  function speak(
    text,
    onFinished
  ) {
    if (
      !window.speechSynthesis ||
      !text
    ) {
      if (onFinished) {
        onFinished();
      }

      return;
    }

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(
        text
      );

    utterance.lang =
      "en-US";

    utterance.rate =
      0.95;

    utterance.pitch =
      1;

    utterance.volume =
      1;

    utterance.onstart =
      () => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        setSpeaking(true);

        setStatus(
          "🤖 AI is asking the question..."
        );
      };

    utterance.onend =
      () => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        setSpeaking(false);

        if (onFinished) {
          setTimeout(
            () => {
              if (
                mountedRef.current
              ) {
                onFinished();
              }
            },
            500
          );
        }
      };

    utterance.onerror =
      (event) => {
        console.warn(
          "Speech synthesis error:",
          event
        );

        if (
          !mountedRef.current
        ) {
          return;
        }

        setSpeaking(false);

        setStatus(
          "⚠️ AI voice playback was interrupted."
        );

        if (onFinished) {
          onFinished();
        }
      };

    window.speechSynthesis.speak(
      utterance
    );
  }

  // ==========================================================
  // SPEECH RECOGNITION
  // ==========================================================

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (
      !SpeechRecognition
    ) {
      setSupported(false);

      setStatus(
        "Speech Recognition is not supported in this browser."
      );

      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.continuous =
      true;

    recognition.interimResults =
      true;

    recognition.lang =
      "en-US";

    recognition.maxAlternatives =
      1;

    recognition.onstart =
      () => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        setListening(true);

        setSpeaking(false);

        setStatus(
          "🎤 Listening..."
        );
      };

    recognition.onresult =
      (event) => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        let finalText =
          transcriptRef.current;

        let interimText =
          "";

        for (
          let i =
            event.resultIndex;
          i <
            event.results.length;
          i++
        ) {
          const text =
            event.results[i][0]
              ?.transcript || "";

          if (
            event.results[i]
              .isFinal
          ) {
            finalText +=
              ` ${text}`;
          } else {
            interimText +=
              ` ${text}`;
          }
        }

        const combined =
          `${finalText} ${interimText}`
            .replace(
              /\s+/g,
              " "
            )
            .trim();

        if (combined) {
          setTranscript(
            combined
          );
        }

        clearTimeout(
          silenceTimerRef.current
        );

        if (
          finalText.trim()
        ) {
          transcriptRef.current =
            finalText.trim();

          silenceTimerRef.current =
            setTimeout(
              () => {
                if (
                  mountedRef.current &&
                  transcriptRef.current.trim()
                ) {
                  stopInterview();
                }
              },
              2500
            );
        }
      };

    recognition.onerror =
      (event) => {
        console.error(
          "Speech recognition error:",
          event
        );

        if (
          !mountedRef.current
        ) {
          return;
        }

        setListening(false);

        if (
          event.error ===
          "not-allowed"
        ) {
          setStatus(
            "❌ Microphone permission was denied."
          );
        } else if (
          event.error ===
          "no-speech"
        ) {
          setStatus(
            "🎤 No speech detected. Please try again."
          );
        } else if (
          event.error ===
          "aborted"
        ) {
          setStatus(
            "Recording stopped."
          );
        } else {
          setStatus(
            "❌ " +
              event.error
          );
        }
      };

    recognition.onend =
      () => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        setListening(false);
      };

    recognitionRef.current =
      recognition;

    return () => {
      try {
        recognition.stop();
      } catch (error) {
        console.warn(
          "Speech recognition cleanup:",
          error
        );
      }
    };
  }, []);

  // ==========================================================
  // START RECORDING
  // ==========================================================

  async function startInterview() {
    if (
      !recognitionRef.current ||
      !supported
    ) {
      return;
    }

    if (
      listening ||
      evaluating ||
      interviewFinished ||
      speaking
    ) {
      return;
    }

    try {
      await createInterviewSession();
    } catch (error) {
      console.error(
        "Could not create interview session:",
        error
      );

      setStatus(
        error?.message ||
          "❌ Could not start interview."
      );

      return;
    }

    transcriptRef.current =
      "";

    setTranscript("");

    evaluationTriggeredRef.current =
      false;

    setStatus(
      "🎤 Listening..."
    );

    try {
      recognitionRef.current.start();
    } catch (error) {
      console.warn(
        "Speech recognition could not start:",
        error
      );

      setStatus(
        "⚠️ Microphone is already active."
      );
    }
  }

  // ==========================================================
  // STOP RECORDING
  // ==========================================================

  function stopInterview() {
    clearTimeout(
      silenceTimerRef.current
    );

    try {
      recognitionRef.current?.stop();
    } catch (error) {
      console.warn(
        "Speech recognition could not stop:",
        error
      );
    }

    setListening(false);

    setStatus(
      "🤖 Evaluating your answer..."
    );
  }

  // ==========================================================
  // EVALUATE ANSWER
  // ==========================================================

  async function evaluateAnswer(
    answerText
  ) {
    const cleanedAnswer =
      String(
        answerText || ""
      ).trim();

    if (
      !cleanedAnswer ||
      cleanedAnswer.length < 5
    ) {
      setStatus(
        "🎤 Please give a more complete answer."
      );

      evaluationTriggeredRef.current =
        false;

      return;
    }

    if (
      evaluationTriggeredRef.current
    ) {
      return;
    }

    evaluationTriggeredRef.current =
      true;

    try {
      setEvaluating(true);

      setStatus(
        "🤖 AI is evaluating your answer..."
      );

      await createInterviewSession();

      const response =
        await axios.post(
          `${API_BASE_URL}/voice-interview`,
          {
            university:
              universityRef.current,

            question:
              questionRef.current,

            answer:
              cleanedAnswer,

            questionNumber:
              questionNumberRef.current,

            totalQuestions:
              TOTAL_QUESTIONS,

            conversation:
              conversationRef.current,
          }
        );

      const data =
        response.data?.data;

      if (!data) {
        throw new Error(
          "Invalid evaluation response."
        );
      }

      if (
        !mountedRef.current
      ) {
        return;
      }

      setReview(data);

      // --------------------------------------------------------
      // IMPORTANT:
      // Store evaluation scores DIRECTLY on the conversation
      // item so the final backend summary can use them.
      // --------------------------------------------------------

      const newEntry = {
        question:
          questionRef.current,

        answer:
          cleanedAnswer,

        review:
          data,

        overallScore:
          Number(
            data.overallScore
          ) || 0,

        confidence:
          Number(
            data.confidence
          ) || 0,

        clarity:
          Number(
            data.clarity
          ) || 0,

        authenticity:
          Number(
            data.authenticity
          ) || 0,

        leadership:
          Number(
            data.leadership
          ) || 0,

        communication:
          Number(
            data.communication
          ) || 0,
      };

      const updatedConversation =
        [
          ...conversationRef.current,
          newEntry,
        ];

      conversationRef.current =
        updatedConversation;

      setConversation(
        updatedConversation
      );

      const isLastQuestion =
        questionNumberRef.current >=
        TOTAL_QUESTIONS;

      // --------------------------------------------------------
      // NEXT QUESTION
      // --------------------------------------------------------

      if (
        !isLastQuestion &&
        data.nextQuestion
      ) {
        const nextQuestion =
          String(
            data.nextQuestion
          ).trim();

        const nextQuestionNumber =
          questionNumberRef.current +
          1;

        await saveInterviewDraft({
          completedConversation:
            updatedConversation,

          nextQuestion,

          nextQuestionNumber,

          latestReview:
            data,
        });

        setQuestionNumber(
          nextQuestionNumber
        );

        questionNumberRef.current =
          nextQuestionNumber;

        setCurrentQuestion(
          nextQuestion
        );

        questionRef.current =
          nextQuestion;

        setTranscript("");

        transcriptRef.current =
          "";

        evaluationTriggeredRef.current =
          false;

        setStatus(
          "🤖 Preparing your next question..."
        );

        speak(
          nextQuestion,
          () => {
            startInterview();
          }
        );
      } else {
        // ------------------------------------------------------
        // LAST ANSWER
        // ------------------------------------------------------

        await saveInterviewDraft({
          completedConversation:
            updatedConversation,

          nextQuestion:
            questionRef.current,

          nextQuestionNumber:
            questionNumberRef.current,

          latestReview:
            data,
        });

        await finishInterview(
          updatedConversation
        );
      }
    } catch (error) {
      console.error(
        "Voice interview evaluation error:",
        error
      );

      if (
        !mountedRef.current
      ) {
        return;
      }

      evaluationTriggeredRef.current =
        false;

      setStatus(
        error?.response?.data?.message ||
          error?.message ||
          "❌ Failed to evaluate interview answer."
      );
    } finally {
      if (
        mountedRef.current
      ) {
        setEvaluating(false);
      }
    }
  }

  // ==========================================================
  // FINALIZE INTERVIEW
  // ==========================================================

  async function finishInterview(
    completedConversation
  ) {
    try {
      setEvaluating(true);

      setStatus(
        "🏆 Creating your final interview assessment..."
      );

      const response =
        await axios.post(
          `${API_BASE_URL}/voice-interview/finalize`,
          {
            university:
              universityRef.current,

            conversation:
              completedConversation,

            totalQuestions:
              TOTAL_QUESTIONS,
          }
        );

      const summary =
        response.data?.data;

      if (!summary) {
        throw new Error(
          "Final interview summary was not returned."
        );
      }

      if (
        !mountedRef.current
      ) {
        return;
      }

      // --------------------------------------------------------
      // NORMALIZE CURRENT BACKEND FIELD NAMES
      // --------------------------------------------------------

      const normalizedSummary = {
        ...summary,

        strongestAreas:
          Array.isArray(
            summary.strongestAreas
          )
            ? summary.strongestAreas
            : Array.isArray(
                summary.strengths
              )
            ? summary.strengths
            : [],

        improvementAreas:
          Array.isArray(
            summary.improvementAreas
          )
            ? summary.improvementAreas
            : Array.isArray(
                summary.weaknesses
              )
            ? summary.weaknesses
            : [],

        overallFeedback:
          summary.overallFeedback ||
          summary.feedback ||
          "",

        finalRecommendation:
          summary.finalRecommendation ||
          summary.recommendation ||
          "",

        interviewReadiness:
          summary.interviewReadiness ||
          summary.readiness ||
          "",

        actionItems:
          Array.isArray(
            summary.actionItems
          )
            ? summary.actionItems
            : [],

        nextSteps:
          Array.isArray(
            summary.nextSteps
          )
            ? summary.nextSteps
            : [],

        // Compatibility with existing UI
        strengths:
          Array.isArray(
            summary.strongestAreas
          )
            ? summary.strongestAreas
            : Array.isArray(
                summary.strengths
              )
            ? summary.strengths
            : [],

        weaknesses:
          Array.isArray(
            summary.improvementAreas
          )
            ? summary.improvementAreas
            : Array.isArray(
                summary.weaknesses
              )
            ? summary.weaknesses
            : [],

        feedback:
          summary.overallFeedback ||
          summary.feedback ||
          "",

        recommendation:
          summary.finalRecommendation ||
          summary.recommendation ||
          "",

        readiness:
          summary.interviewReadiness ||
          summary.readiness ||
          "",
      };

      setFinalSummary(
        normalizedSummary
      );

      setReview(
        normalizedSummary
      );

      setInterviewFinished(
        true
      );

      setSpeaking(false);

      setStatus(
        "🎉 Interview Completed"
      );

      // --------------------------------------------------------
      // SAVE FINAL INTERVIEW
      // --------------------------------------------------------

      await saveInterview(
        completedConversation,
        normalizedSummary
      );

      // --------------------------------------------------------
      // COMPLETION NOTIFICATION
      // --------------------------------------------------------

      if (
        !notificationCreatedRef.current &&
        auth.currentUser
      ) {
        try {
          notificationCreatedRef.current =
            true;

          await createNotification({
            title:
              "Voice Interview Completed",

            description:
              `Your ${
                universityRef.current ||
                "college"
              } voice interview is complete. Your overall score is ${
                Number(
                  normalizedSummary.overallScore
                ) || 0
              }/100.`,

            category:
              "Interview",

            priority:
              "success",

            link:
              "/interview-coach",

            uid:
              auth.currentUser.uid,
          });
        } catch (
          notificationError
        ) {
          notificationCreatedRef.current =
            false;

          console.error(
            "Voice interview notification error:",
            notificationError
          );
        }
      }
    } catch (error) {
      console.error(
        "Final interview error:",
        error
      );

      if (
        !mountedRef.current
      ) {
        return;
      }

      setStatus(
        "⚠️ Interview completed, but the final report could not be generated."
      );
    } finally {
      if (
        mountedRef.current
      ) {
        setEvaluating(false);
      }
    }
  }

  // ==========================================================
  // AUTO EVALUATE AFTER RECORDING
  // ==========================================================

  useEffect(() => {
    if (
      !listening &&
      !speaking &&
      transcriptRef.current.trim() &&
      !evaluating &&
      !interviewFinished &&
      !evaluationTriggeredRef.current
    ) {
      evaluateAnswer(
        transcriptRef.current
      );
    }
  }, [
    listening,
    speaking,
    evaluating,
    interviewFinished,
  ]);

  // ==========================================================
  // FIRST QUESTION
  // ==========================================================

  useEffect(() => {
    if (
      loadingInterview ||
      hasActiveInterview
    ) {
      return;
    }

    const timer =
      setTimeout(
        () => {
          if (
            mountedRef.current &&
            !hasActiveInterview
          ) {
            speak(
              DEFAULT_QUESTION
            );
          }
        },
        500
      );

    return () => {
      clearTimeout(timer);
    };
  }, [
    loadingInterview,
    hasActiveInterview,
  ]);

  // ==========================================================
  // START ANSWER BUTTON
  // ==========================================================

  async function handleStartAnswer() {
    if (
      evaluating ||
      interviewFinished ||
      listening ||
      speaking ||
      loadingInterview
    ) {
      return;
    }

    try {
      if (!hasActiveInterview) {
        notificationCreatedRef.current =
          false;
      }

      await createInterviewSession();

      setTranscript("");

      transcriptRef.current =
        "";

      setReview(null);

      evaluationTriggeredRef.current =
        false;

      speak(
        currentQuestion,
        () => {
          startInterview();
        }
      );
    } catch (error) {
      console.error(
        "Unable to start interview:",
        error
      );

      setStatus(
        error?.message ||
          "❌ Unable to start interview."
      );
    }
  }

  // ==========================================================
  // UI
  // ==========================================================

  if (loadingInterview) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <div className="text-center">

          <div className="mx-auto h-14 w-14 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />

          <h2 className="mt-6 text-2xl font-bold text-slate-800 dark:text-white">
            Restoring your interview...
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Checking your saved interview progress.
          </p>

        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="text-center">

        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 px-5 py-2 text-sm font-semibold text-blue-600 dark:text-blue-400">

          <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />

          AI Interview Coach

        </div>

        <h2 className="mt-5 text-4xl font-bold text-slate-800 dark:text-white">
          🎤 AI Voice Interview
        </h2>

        <p className="mt-3 text-blue-600 dark:text-blue-400 font-semibold text-lg">
          {university ||
            "University"} Admissions Interview
        </p>

        <p className="mt-4 max-w-3xl mx-auto text-slate-600 dark:text-slate-400 leading-7">
          Speak naturally. Your AI interviewer
          will ask adaptive questions, evaluate
          your responses, and build a complete
          admissions interview assessment.
        </p>

        {hasActiveInterview &&
          !interviewFinished && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-5 py-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
              <span>↻</span>
              Previous interview progress restored
            </div>
          )}

      </div>

      {/* ======================================================
          PROGRESS
      ====================================================== */}

      <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-8">

        <div className="flex justify-between items-center mb-3">

          <span className="font-semibold text-slate-800 dark:text-white">
            Question {questionNumber} /{" "}
            {TOTAL_QUESTIONS}
          </span>

          <span className="font-bold text-blue-600 dark:text-blue-400">
            {Math.round(
              (questionNumber /
                TOTAL_QUESTIONS) *
                100
            )}
            %
          </span>

        </div>

        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">

          <div
            className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 transition-all duration-700"
            style={{
              width: `${
                (questionNumber /
                  TOTAL_QUESTIONS) *
                100
              }%`,
            }}
          />

        </div>

        <div className="flex justify-between mt-3 text-xs text-slate-400">
          <span>Start</span>
          <span>
            {TOTAL_QUESTIONS} questions
          </span>
          <span>Finish</span>
        </div>

      </div>

      {/* ======================================================
          BROWSER SUPPORT
      ====================================================== */}

      {!supported && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-6 text-red-700 dark:text-red-300">

          <div className="flex gap-4">

            <div className="text-2xl">
              ⚠️
            </div>

            <div>

              <h3 className="font-bold text-lg">
                Speech Recognition Unavailable
              </h3>

              <p className="mt-1">
                Please use the latest version
                of Google Chrome for voice interviews.
              </p>

            </div>

          </div>

        </div>
      )}

      {/* ======================================================
          MAIN INTERVIEW
      ====================================================== */}

      <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-10">

        <div className="text-center">

          <div className="mb-10">

            <AIRobot
              listening={listening}
              speaking={speaking}
              evaluating={evaluating}
              interviewFinished={
                interviewFinished
              }
            />

          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/40 px-5 py-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
            Question {questionNumber}
          </div>

          <h3 className="mt-5 text-2xl font-bold text-slate-800 dark:text-white">
            Current Question
          </h3>

          <div className="mt-6 max-w-3xl mx-auto rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-7">

            <p className="text-2xl leading-10 font-medium text-slate-700 dark:text-slate-200">
              {currentQuestion}
            </p>

          </div>

          <div className="mt-8">

            {!listening ? (
              <button
                onClick={
                  handleStartAnswer
                }
                disabled={
                  !supported ||
                  evaluating ||
                  interviewFinished ||
                  speaking ||
                  loadingInterview
                }
                className="px-8 py-4 rounded-2xl bg-green-600 hover:bg-green-700 active:scale-95 text-white font-bold transition-all duration-200 shadow-lg shadow-green-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                🎤{" "}
                {hasActiveInterview
                  ? "Continue Answer"
                  : "Start Answer"}
              </button>
            ) : (
              <button
                onClick={
                  stopInterview
                }
                className="px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold transition-all duration-200 shadow-lg shadow-red-600/20"
              >
                🛑 Stop Recording
              </button>
            )}

          </div>

          <div className="mt-8 flex justify-center">

            <div className="inline-flex items-center gap-3 rounded-full bg-slate-100 dark:bg-slate-800 px-6 py-3">

              <div
                className={`h-3 w-3 rounded-full ${
                  listening
                    ? "bg-green-500"
                    : evaluating
                    ? "bg-purple-500"
                    : speaking
                    ? "bg-cyan-500"
                    : interviewFinished
                    ? "bg-yellow-500"
                    : "bg-blue-500"
                } animate-pulse`}
              />

              <span className="font-medium text-slate-700 dark:text-slate-300">
                {status}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* ======================================================
          TRANSCRIPT
      ====================================================== */}

      <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-8">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
              📝 Live Transcript
            </h3>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your spoken answer appears here automatically.
            </p>

          </div>

          {listening && (
            <div className="flex items-center gap-2 rounded-full bg-green-50 dark:bg-green-950/30 px-4 py-2 text-sm font-semibold text-green-600 dark:text-green-400">

              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />

              Recording

            </div>
          )}

        </div>

        <div className="min-h-[180px] rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6">

          {transcript ? (
            <p className="leading-8 whitespace-pre-wrap text-slate-700 dark:text-slate-300">
              {transcript}
            </p>
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[130px] text-center">

              <div className="text-4xl mb-3">
                🎙️
              </div>

              <p className="text-slate-400">
                Your spoken answer will appear here...
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Click "Start Answer" and speak naturally.
              </p>

            </div>
          )}

        </div>

      </div>

      {/* ======================================================
          EVALUATING
      ====================================================== */}

      {evaluating && (
        <div className="rounded-3xl bg-blue-50 dark:bg-slate-900 border border-blue-100 dark:border-slate-800 p-8 text-center shadow-xl">

          <div className="flex justify-center mb-6">

            <div className="relative h-16 w-16">

              <div className="absolute inset-0 rounded-full border-4 border-blue-200 dark:border-blue-900" />

              <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />

            </div>

          </div>

          <h2 className="text-3xl font-bold text-blue-700 dark:text-blue-400">
            🤖 AI is evaluating your interview...
          </h2>

          <p className="mt-4 max-w-2xl mx-auto text-slate-600 dark:text-slate-400">
            Analyzing your response and comparing
            it with the rest of your interview.
          </p>

        </div>
      )}

      {/* ======================================================
          COMPLETED
      ====================================================== */}

      {interviewFinished && (
        <div className="rounded-3xl bg-gradient-to-r from-green-600 to-emerald-500 text-white p-10 shadow-xl text-center">

          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-white/20">

            <span className="text-5xl">
              🎉
            </span>

          </div>

          <h2 className="text-4xl font-bold">
            Interview Completed
          </h2>

          <p className="mt-4 text-lg max-w-2xl mx-auto text-green-50">
            Excellent work! You completed your
            AI admissions interview.
          </p>

          {savingInterview && (
            <p className="mt-4 text-green-100">
              Saving your interview report...
            </p>
          )}

          {interviewSaved && (
            <p className="mt-4 font-semibold text-white">
              ✅ Interview report saved to your history.
            </p>
          )}

        </div>
      )}

      {/* ======================================================
          FINAL SCORE
      ====================================================== */}

      {finalSummary && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-8">

          <div className="text-center">

            <div className="text-5xl">
              🏆
            </div>

            <h2 className="mt-4 text-3xl font-bold text-slate-800 dark:text-white">
              Final Interview Assessment
            </h2>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Your performance across the complete interview.
            </p>

          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-8">

            <SummaryScore
              title="Overall"
              value={
                finalSummary.overallScore
              }
              color="blue"
            />

            <SummaryScore
              title="Confidence"
              value={
                finalSummary.confidence
              }
              color="green"
            />

            <SummaryScore
              title="Communication"
              value={
                finalSummary.communication
              }
              color="purple"
            />

            <SummaryScore
              title="Clarity"
              value={
                finalSummary.clarity
              }
              color="indigo"
            />

            <SummaryScore
              title="Authenticity"
              value={
                finalSummary.authenticity
              }
              color="orange"
            />

            <SummaryScore
              title="Leadership"
              value={
                finalSummary.leadership
              }
              color="red"
            />

          </div>

          {/* --------------------------------------------------
              OVERALL FEEDBACK
          -------------------------------------------------- */}

          {(finalSummary.overallFeedback ||
            finalSummary.feedback) && (
            <div className="mt-8 rounded-2xl bg-slate-50 dark:bg-slate-800 p-6">

              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                AI Assessment
              </h3>

              <p className="mt-4 leading-8 whitespace-pre-wrap text-slate-600 dark:text-slate-300">
                {finalSummary.overallFeedback ||
                  finalSummary.feedback}
              </p>

            </div>
          )}

          {/* --------------------------------------------------
              STRONGEST AREAS
          -------------------------------------------------- */}

          {Array.isArray(
            finalSummary.strongestAreas
          ) &&
            finalSummary.strongestAreas.length >
              0 && (
              <div className="mt-6 rounded-2xl bg-green-50 dark:bg-green-950/20 p-6">

                <h3 className="text-xl font-bold text-green-700 dark:text-green-400">
                  💪 Strongest Areas
                </h3>

                <ul className="mt-4 space-y-3">
                  {finalSummary.strongestAreas.map(
                    (item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-slate-700 dark:text-slate-300"
                      >
                        <span className="font-bold text-green-600">
                          {index + 1}.
                        </span>

                        <span>
                          {item}
                        </span>
                      </li>
                    )
                  )}
                </ul>

              </div>
            )}

          {/* --------------------------------------------------
              IMPROVEMENT AREAS
          -------------------------------------------------- */}

          {Array.isArray(
            finalSummary.improvementAreas
          ) &&
            finalSummary.improvementAreas.length >
              0 && (
              <div className="mt-6 rounded-2xl bg-orange-50 dark:bg-orange-950/20 p-6">

                <h3 className="text-xl font-bold text-orange-700 dark:text-orange-400">
                  🎯 Improvement Areas
                </h3>

                <ul className="mt-4 space-y-3">
                  {finalSummary.improvementAreas.map(
                    (item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-slate-700 dark:text-slate-300"
                      >
                        <span className="font-bold text-orange-600">
                          {index + 1}.
                        </span>

                        <span>
                          {item}
                        </span>
                      </li>
                    )
                  )}
                </ul>

              </div>
            )}

          {/* --------------------------------------------------
              ACTION ITEMS
          -------------------------------------------------- */}

          {Array.isArray(
            finalSummary.actionItems
          ) &&
            finalSummary.actionItems.length >
              0 && (
              <div className="mt-6 rounded-2xl bg-blue-50 dark:bg-blue-950/30 p-6">

                <h3 className="text-xl font-bold text-blue-700 dark:text-blue-400">
                  📌 Action Items
                </h3>

                <ul className="mt-4 space-y-3">
                  {finalSummary.actionItems.map(
                    (item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-slate-700 dark:text-slate-300"
                      >
                        <span className="font-bold text-blue-600">
                          {index + 1}.
                        </span>

                        <span>
                          {item}
                        </span>
                      </li>
                    )
                  )}
                </ul>

              </div>
            )}

          {/* --------------------------------------------------
              RECOMMENDATION
          -------------------------------------------------- */}

          {(finalSummary.finalRecommendation ||
            finalSummary.recommendation) && (
            <div className="mt-6 rounded-2xl bg-blue-50 dark:bg-blue-950/30 p-6">

              <h3 className="font-bold text-blue-700 dark:text-blue-400">
                🎯 Recommendation
              </h3>

              <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
                {finalSummary.finalRecommendation ||
                  finalSummary.recommendation}
              </p>

            </div>
          )}

          {/* --------------------------------------------------
              INTERVIEW READINESS
          -------------------------------------------------- */}

          {(finalSummary.interviewReadiness ||
            finalSummary.readiness) && (
            <div className="mt-6 text-center">

              <span className="inline-flex rounded-full bg-green-100 dark:bg-green-950/40 px-5 py-2 font-bold text-green-700 dark:text-green-300">
                {finalSummary.interviewReadiness ||
                  finalSummary.readiness}
              </span>

            </div>
          )}

          {/* --------------------------------------------------
              NEXT STEPS
          -------------------------------------------------- */}

          {Array.isArray(
            finalSummary.nextSteps
          ) &&
            finalSummary.nextSteps.length >
              0 && (
              <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-800 p-6">

                <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                  🚀 Next Steps
                </h3>

                <ul className="mt-4 space-y-3">
                  {finalSummary.nextSteps.map(
                    (item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-slate-700 dark:text-slate-300"
                      >
                        <span className="font-bold text-blue-600">
                          {index + 1}.
                        </span>

                        <span>
                          {item}
                        </span>
                      </li>
                    )
                  )}
                </ul>

              </div>
            )}

        </div>
      )}

      {/* ======================================================
          TIMELINE
      ====================================================== */}

      {conversation.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-8">

          <div className="mb-8">

            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">
              📜 Interview Timeline
            </h2>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Review your answers and AI evaluation throughout the interview.
            </p>

          </div>

          <div className="space-y-6">

            {conversation.map(
              (
                item,
                index
              ) => (
                <div
                  key={`${index}-${item.question}`}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                >

                  <div className="bg-blue-50 dark:bg-blue-950/30 p-6">

                    <div className="flex items-center gap-3">

                      <div className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                        {index + 1}
                      </div>

                      <div>

                        <h3 className="font-bold text-blue-700 dark:text-blue-400">
                          Question{" "}
                          {index + 1}
                        </h3>

                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          AI Interviewer
                        </p>

                      </div>

                    </div>

                    <p className="mt-5 leading-7 text-slate-700 dark:text-slate-300">
                      {item.question}
                    </p>

                  </div>

                  <div className="p-6">

                    <div className="flex items-center gap-3">

                      <div className="h-10 w-10 rounded-xl bg-green-100 dark:bg-green-950/40 flex items-center justify-center">
                        🎤
                      </div>

                      <h3 className="font-bold text-green-700 dark:text-green-400">
                        Your Answer
                      </h3>

                    </div>

                    <p className="mt-5 leading-8 whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                      {item.answer}
                    </p>

                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-6">

                    <div className="flex items-center justify-between">

                      <div>

                        <h3 className="font-bold text-purple-700 dark:text-purple-400">
                          AI Score
                        </h3>

                      </div>

                      <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                        {item.review?.overallScore ??
                          item.overallScore ??
                          "—"}
                        /100
                      </div>

                    </div>

                  </div>

                </div>
              )
            )}

          </div>

        </div>
      )}

      {/* ======================================================
          TIPS
      ====================================================== */}

      {!interviewFinished && (
        <div className="rounded-3xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 border border-blue-100 dark:border-slate-700 p-8 shadow-xl">

          <div className="flex items-start gap-4">

            <div className="h-12 w-12 flex-shrink-0 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl">
              💡
            </div>

            <div>

              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                Interview Tip
              </h2>

              <p className="mt-3 leading-7 text-slate-600 dark:text-slate-400">
                Take a moment to organize your thoughts.
                Speak naturally, use specific examples,
                and focus on telling your own story rather
                than trying to sound perfect.
              </p>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

// ============================================================
// SUMMARY SCORE COMPONENT
// ============================================================

function SummaryScore({
  title,
  value,
  color,
}) {
  const colorClasses = {
    blue:
      "text-blue-600 dark:text-blue-400",

    green:
      "text-green-600 dark:text-green-400",

    purple:
      "text-purple-600 dark:text-purple-400",

    indigo:
      "text-indigo-600 dark:text-indigo-400",

    orange:
      "text-orange-600 dark:text-orange-400",

    red:
      "text-red-600 dark:text-red-400",
  };

  const safeValue =
    Math.min(
      100,
      Math.max(
        0,
        Number(value) || 0
      )
    );

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-6">

      <div className="flex items-center justify-between">

        <span className="font-semibold text-slate-600 dark:text-slate-300">
          {title}
        </span>

        <span
          className={`text-2xl font-bold ${
            colorClasses[color]
          }`}
        >
          {safeValue}
        </span>

      </div>

      <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">

        <div
          className={`h-full rounded-full ${
            color === "green"
              ? "bg-green-500"
              : color === "purple"
              ? "bg-purple-500"
              : color === "indigo"
              ? "bg-indigo-500"
              : color === "orange"
              ? "bg-orange-500"
              : color === "red"
              ? "bg-red-500"
              : "bg-blue-500"
          }`}
          style={{
            width: `${safeValue}%`,
          }}
        />

      </div>

    </div>
  );
}
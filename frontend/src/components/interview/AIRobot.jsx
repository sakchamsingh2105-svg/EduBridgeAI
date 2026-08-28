import React, { useEffect, useRef, useState } from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

import robotAnimation from "../../assets/Robot-Bot-3D.lottie";

export default function AIRobot({
  listening = false,
  speaking = false,
  evaluating = false,
  interviewFinished = false,
}) {
  // --------------------------------
  // ROBOT STATE
  // --------------------------------

  let state = "idle";

  if (interviewFinished) {
    state = "finished";
  } else if (evaluating) {
    state = "evaluating";
  } else if (listening) {
    state = "listening";
  } else if (speaking) {
    state = "speaking";
  }

  // --------------------------------
  // AUDIO REACTIVITY
  // --------------------------------

  const [audioLevel, setAudioLevel] = useState(0);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const microphoneRef = useRef(null);
  const animationFrameRef = useRef(null);

  // --------------------------------
  // MICROPHONE ANALYZER
  // --------------------------------

  useEffect(() => {
    let cancelled = false;

    async function startAudioAnalysis() {
      if (!listening) {
        stopAudioAnalysis();
        return;
      }

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        return;
      }

      try {
        const stream =
          await navigator.mediaDevices.getUserMedia({
            audio: true,
          });

        if (cancelled) {
          stream.getTracks().forEach((track) =>
            track.stop()
          );
          return;
        }

        const AudioContext =
          window.AudioContext ||
          window.webkitAudioContext;

        if (!AudioContext) {
          return;
        }

        const audioContext =
          new AudioContext();

        const analyser =
          audioContext.createAnalyser();

        analyser.fftSize = 256;

        analyser.smoothingTimeConstant = 0.75;

        const microphone =
          audioContext.createMediaStreamSource(
            stream
          );

        microphone.connect(analyser);

        audioContextRef.current =
          audioContext;

        analyserRef.current =
          analyser;

        microphoneRef.current =
          stream;

        const dataArray =
          new Uint8Array(
            analyser.frequencyBinCount
          );

        function updateLevel() {
          if (cancelled) return;

          analyser.getByteFrequencyData(
            dataArray
          );

          let total = 0;

          for (
            let i = 0;
            i < dataArray.length;
            i++
          ) {
            total += dataArray[i];
          }

          const average =
            total / dataArray.length;

          const normalized =
            Math.min(
              1,
              average / 80
            );

          setAudioLevel(normalized);

          animationFrameRef.current =
            requestAnimationFrame(
              updateLevel
            );
        }

        updateLevel();
      } catch (error) {
        console.warn(
          "Robot microphone visualization unavailable:",
          error
        );
      }
    }

    startAudioAnalysis();

    return () => {
      cancelled = true;
      stopAudioAnalysis();
    };
  }, [listening]);

  // --------------------------------
  // STOP AUDIO ANALYSIS
  // --------------------------------

  function stopAudioAnalysis() {
    if (
      animationFrameRef.current
    ) {
      cancelAnimationFrame(
        animationFrameRef.current
      );

      animationFrameRef.current =
        null;
    }

    if (
      microphoneRef.current
    ) {
      microphoneRef.current
        .getTracks()
        .forEach((track) =>
          track.stop()
        );

      microphoneRef.current =
        null;
    }

    if (
      audioContextRef.current
    ) {
      audioContextRef.current
        .close()
        .catch(() => {});

      audioContextRef.current =
        null;
    }

    analyserRef.current =
      null;

    setAudioLevel(0);
  }

  // --------------------------------
  // CLEANUP
  // --------------------------------

  useEffect(() => {
    return () => {
      stopAudioAnalysis();
    };
  }, []);

  // --------------------------------
  // STATE INFORMATION
  // --------------------------------

  const stateInfo = {
    idle: {
      label: "AI Interviewer",
      description:
        "Ready for your answer",
      icon: "🤖",
    },

    speaking: {
      label: "AI Interviewer",
      description:
        "AI is speaking...",
      icon: "🔊",
    },

    listening: {
      label: "Listening",
      description:
        "I'm listening to your answer...",
      icon: "🎤",
    },

    evaluating: {
      label: "Analyzing Answer",
      description:
        "AI is evaluating your response...",
      icon: "🧠",
    },

    finished: {
      label: "Interview Complete",
      description:
        "Great job! Your interview is finished.",
      icon: "🎉",
    },
  };

  const current =
    stateInfo[state];

  // --------------------------------
  // DYNAMIC ROBOT SCALE
  // --------------------------------

  let robotScale =
    "scale-100";

  if (state === "speaking") {
    robotScale =
      "scale-[1.04]";
  }

  if (state === "listening") {
    const scale =
      1 +
      audioLevel * 0.08;

    robotScale = "";

    return (
      <RobotUI
        state={state}
        current={current}
        robotScale={robotScale}
        audioLevel={audioLevel}
        scale={scale}
        robotAnimation={robotAnimation}
      />
    );
  }

  if (state === "evaluating") {
    robotScale =
      "scale-[1.02]";
  }

  if (state === "finished") {
    robotScale =
      "scale-[1.06]";
  }

  return (
    <RobotUI
      state={state}
      current={current}
      robotScale={robotScale}
      audioLevel={audioLevel}
      scale={1}
      robotAnimation={robotAnimation}
    />
  );
}

// ======================================================
// ROBOT UI
// ======================================================

function RobotUI({
  state,
  current,
  robotScale,
  audioLevel,
  scale,
  robotAnimation,
}) {
  // --------------------------------
  // STATE COLORS
  // --------------------------------

  const glowClass =
    state === "listening"
      ? "bg-green-400"
      : state === "speaking"
      ? "bg-blue-400"
      : state === "evaluating"
      ? "bg-purple-400"
      : state === "finished"
      ? "bg-yellow-400"
      : "bg-cyan-400";

  const statusColor =
    state === "listening"
      ? "bg-green-500"
      : state === "speaking"
      ? "bg-blue-500"
      : state === "evaluating"
      ? "bg-purple-500"
      : state === "finished"
      ? "bg-yellow-500"
      : "bg-cyan-500";

  // --------------------------------
  // ROBOT ANIMATION CLASS
  // --------------------------------

  let animationClass =
    "";

  if (state === "idle") {
    animationClass =
      "animate-[float_3s_ease-in-out_infinite]";
  }

  if (state === "speaking") {
    animationClass =
      "animate-[float_1.6s_ease-in-out_infinite]";
  }

  if (state === "listening") {
    animationClass =
      "animate-[float_2s_ease-in-out_infinite]";
  }

  if (state === "evaluating") {
    animationClass =
      "animate-[float_1.2s_ease-in-out_infinite]";
  }

  // --------------------------------
  // SCALE STYLE
  // --------------------------------

  const dynamicScale =
    state === "listening"
      ? {
          transform: `scale(${scale})`,
        }
      : {};

  return (
    <div className="flex flex-col items-center">

      {/* -------------------------------- */}
      {/* ROBOT CONTAINER */}
      {/* -------------------------------- */}

      <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">

        {/* OUTER GLOW */}

        <div
          className={`
            absolute
            inset-4
            rounded-full
            blur-3xl
            opacity-30
            transition-all
            duration-300
            ${glowClass}
            ${
              state === "listening" ||
              state === "speaking" ||
              state === "evaluating"
                ? "animate-pulse"
                : ""
            }
          `}
        />

        {/* LISTENING RINGS */}

        {state === "listening" && (
          <>
            <div
              className="absolute inset-3 rounded-full border-2 border-green-400/30 animate-ping"
              style={{
                animationDuration:
                  "1.8s",
              }}
            />

            <div
              className="absolute inset-8 rounded-full border-2 border-green-400/20 animate-ping"
              style={{
                animationDuration:
                  "1.8s",
                animationDelay:
                  "400ms",
              }}
            />
          </>
        )}

        {/* SPEAKING RINGS */}

        {state === "speaking" && (
          <>
            <div
              className="absolute inset-4 rounded-full border-2 border-blue-400/30 animate-ping"
              style={{
                animationDuration:
                  "1.5s",
              }}
            />

            <div
              className="absolute inset-10 rounded-full border border-blue-400/20 animate-ping"
              style={{
                animationDuration:
                  "1.5s",
                animationDelay:
                  "300ms",
              }}
            />
          </>
        )}

        {/* EVALUATING RINGS */}

        {state === "evaluating" && (
          <div
            className="absolute inset-6 rounded-full border-2 border-purple-400/30 animate-spin"
            style={{
              animationDuration:
                "3s",
            }}
          />
        )}

        {/* ROBOT */}

        <div
          className={`
            relative
            z-10
            w-full
            h-full
            transition-all
            duration-300
            ${robotScale}
            ${animationClass}
          `}
          style={dynamicScale}
        >
          <DotLottieReact
            src={robotAnimation}
            loop
            autoplay
            className="w-full h-full"
          />
        </div>

        {/* STATUS DOT */}

        <div
          className={`
            absolute
            top-5
            right-5
            z-20
            w-5
            h-5
            rounded-full
            border-4
            border-white
            dark:border-slate-900
            shadow-lg
            ${statusColor}
            ${
              state !== "finished"
                ? "animate-pulse"
                : ""
            }
          `}
        />

        {/* MICROPHONE LEVEL */}

        {state === "listening" && (
          <div
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-end gap-1.5 h-12"
            aria-label="Microphone activity"
          >
            {[0, 1, 2, 3, 4].map(
              (index) => {
                const multiplier =
                  index === 2
                    ? 1
                    : index === 1 ||
                      index === 3
                    ? 0.75
                    : 0.5;

                const height =
                  10 +
                  audioLevel *
                    35 *
                    multiplier;

                return (
                  <span
                    key={index}
                    className="w-1.5 rounded-full bg-green-500 transition-all duration-75"
                    style={{
                      height: `${height}px`,
                    }}
                  />
                );
              }
            )}
          </div>
        )}

      </div>

      {/* -------------------------------- */}
      {/* ROBOT STATUS */}
      {/* -------------------------------- */}

      <div className="mt-2 text-center">

        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-5 py-2.5 shadow-sm">

          <span className="text-lg">
            {current.icon}
          </span>

          <span className="font-bold text-slate-700 dark:text-slate-200">
            {current.label}
          </span>

        </div>

        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          {current.description}
        </p>

      </div>

      {/* -------------------------------- */}
      {/* LISTENING INDICATOR */}
      {/* -------------------------------- */}

      {state === "listening" && (
        <div className="mt-5 flex items-center gap-1">

          {[0, 1, 2, 3, 4].map(
            (index) => (
              <span
                key={index}
                className="w-1.5 rounded-full bg-green-500 transition-all duration-75"
                style={{
                  height: `${
                    12 +
                    audioLevel *
                      (index === 2
                        ? 32
                        : 22)
                  }px`,
                }}
              />
            )
          )}

        </div>
      )}

      {/* -------------------------------- */}
      {/* SPEAKING INDICATOR */}
      {/* -------------------------------- */}

      {state === "speaking" && (
        <div className="mt-5 flex items-center gap-2">

          <span className="text-xs font-semibold text-blue-500">
            AI SPEAKING
          </span>

          <div className="flex items-center gap-1">

            <span className="w-1.5 h-3 rounded-full bg-blue-500 animate-pulse" />

            <span
              className="w-1.5 h-5 rounded-full bg-blue-500 animate-pulse"
              style={{
                animationDelay:
                  "150ms",
              }}
            />

            <span
              className="w-1.5 h-3 rounded-full bg-blue-500 animate-pulse"
              style={{
                animationDelay:
                  "300ms",
              }}
            />

            <span
              className="w-1.5 h-4 rounded-full bg-blue-500 animate-pulse"
              style={{
                animationDelay:
                  "450ms",
              }}
            />

          </div>

        </div>
      )}

      {/* -------------------------------- */}
      {/* EVALUATING INDICATOR */}
      {/* -------------------------------- */}

      {state === "evaluating" && (
        <div className="mt-5 flex items-center gap-2">

          <span className="text-xs font-semibold text-purple-500">
            ANALYZING
          </span>

          <div className="flex gap-1">

            <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" />

            <span
              className="w-2 h-2 rounded-full bg-purple-500 animate-bounce"
              style={{
                animationDelay:
                  "150ms",
              }}
            />

            <span
              className="w-2 h-2 rounded-full bg-purple-500 animate-bounce"
              style={{
                animationDelay:
                  "300ms",
              }}
            />

          </div>

        </div>
      )}

      {/* -------------------------------- */}
      {/* FINISHED */}
      {/* -------------------------------- */}

      {state === "finished" && (
        <div className="mt-5">

          <div className="rounded-full bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 px-5 py-2 text-sm font-semibold text-green-600 dark:text-green-400">

            🎉 Interview successfully completed

          </div>

        </div>
      )}

    </div>
  );
}
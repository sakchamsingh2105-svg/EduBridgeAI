const express = require("express");
const router = express.Router();

const generateContent = require("../utils/gemini");

// ============================================================
// EDU BRIDGE AI
// PREMIUM COLLEGE RECOMMENDATION ENGINE
//
// Gemini chooses:
// - university IDs
// - fit scores
// - estimated chances
// - reasoning
//
// Backend controls:
// - university names
// - official URLs
// - deadlines
// - deadline times
// - financial-aid notes
// - cost information
// - scholarship information
//
// This prevents Gemini from hallucinating university facts.
// ============================================================


// ============================================================
// VERIFIED UNIVERSITY DATA
// ============================================================
//
// These are REFERENCE-CYCLE dates.
//
// They are NOT automatically Sakcham's future 2028 deadlines.
//
// Update these values when official future-cycle deadlines
// are published.
// ============================================================

const UNIVERSITIES = [

  // ==========================================================
  // HARVARD
  // ==========================================================

  {
    id: "harvard",

    name:
      "Harvard University",

    country:
      "United States",

    location:
      "Cambridge, Massachusetts",

    type:
      "private",

    majors: [
      "Computer Science",
      "Computer Engineering",
      "Artificial Intelligence",
      "Data Science",
      "Engineering",
    ],

    officialWebsite:
      "https://www.harvard.edu/",

    admissionsWebsite:
      "https://college.harvard.edu/admissions/apply",

    currentCycle:
      "2026-27",

    deadlines: {

      early: {
        label:
          "Restrictive Early Action",

        date:
          "November 1",

        time:
          "11:59 PM applicant local time",

        status:
          "verified",
      },

      regular: {
        label:
          "Regular Decision",

        date:
          "January 1",

        time:
          "11:59 PM applicant local time",

        status:
          "verified",
      },

    },

    acceptanceRate: {
      value:
        null,

      label:
        "Extremely selective",

      verified:
        false,
    },

    estimatedAnnualCost: {
      value:
        null,

      currency:
        "USD",

      label:
        "See official Harvard cost information",
    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        true,

      note:
        "Harvard states that it provides need-based financial aid to international students and meets demonstrated need for admitted students.",
    },

    category:
      "reach",

    tags: [
      "Ivy League",
      "Computer Science",
      "Research",
      "Financial Aid",
      "International Students",
    ],
  },


  // ==========================================================
  // MIT
  // ==========================================================

  {
    id:
      "mit",

    name:
      "Massachusetts Institute of Technology",

    country:
      "United States",

    location:
      "Cambridge, Massachusetts",

    type:
      "private",

    majors: [
      "Computer Science",
      "Artificial Intelligence",
      "Electrical Engineering",
      "Computer Engineering",
      "Data Science",
    ],

    officialWebsite:
      "https://www.mit.edu/",

    admissionsWebsite:
      "https://mitadmissions.org/apply/firstyear/",

    currentCycle:
      "2026-27",

    deadlines: {

      early: {

        label:
          "Early Action",

        date:
          "November 1",

        time:
          null,

        status:
          "verified",

      },

      regular: {

        label:
          "Regular Action",

        date:
          "January 5",

        time:
          null,

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "Extremely selective",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "See official MIT cost information",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        true,

      note:
        "MIT provides need-based financial aid; check MIT's official financial-aid information for the student's future cycle.",

    },

    category:
      "reach",

    tags: [
      "STEM",
      "Computer Science",
      "AI",
      "Research",
      "Technology",
    ],
  },


  // ==========================================================
  // STANFORD
  // ==========================================================

  {
    id:
      "stanford",

    name:
      "Stanford University",

    country:
      "United States",

    location:
      "Stanford, California",

    type:
      "private",

    majors: [
      "Computer Science",
      "Artificial Intelligence",
      "Data Science",
      "Electrical Engineering",
    ],

    officialWebsite:
      "https://www.stanford.edu/",

    admissionsWebsite:
      "https://admission.stanford.edu/apply/first-year/",

    currentCycle:
      "2026-27",

    deadlines: {

      early: {

        label:
          "Restrictive Early Action",

        date:
          "November 1",

        time:
          "11:59 PM applicant local time",

        status:
          "verified",

      },

      regular: {

        label:
          "Regular Decision",

        date:
          "January 5",

        time:
          "11:59 PM applicant local time",

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "Extremely selective",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "See Stanford official cost information",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        true,

      note:
        "Check Stanford's official financial-aid policies for the applicant's future cycle.",

    },

    category:
      "reach",

    tags: [
      "Technology",
      "Computer Science",
      "Research",
      "Entrepreneurship",
    ],
  },


  // ==========================================================
  // PRINCETON
  // ==========================================================

  {
    id:
      "princeton",

    name:
      "Princeton University",

    country:
      "United States",

    location:
      "Princeton, New Jersey",

    type:
      "private",

    majors: [
      "Computer Science",
      "Engineering",
      "Mathematics",
      "Artificial Intelligence",
    ],

    officialWebsite:
      "https://www.princeton.edu/",

    admissionsWebsite:
      "https://admission.princeton.edu/apply",

    currentCycle:
      "2026-27",

    deadlines: {

      early: {

        label:
          "Single-Choice Early Action",

        date:
          "November 1",

        time:
          null,

        status:
          "verified",

      },

      regular: {

        label:
          "Regular Decision",

        date:
          "January 1",

        time:
          null,

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "Extremely selective",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "See official Princeton cost information",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        true,

      note:
        "Check Princeton's official financial-aid policies for the applicant's future cycle.",

    },

    category:
      "reach",

    tags: [
      "Ivy League",
      "Computer Science",
      "Research",
      "Financial Aid",
    ],
  },


  // ==========================================================
  // CORNELL
  // ==========================================================

  {
    id:
      "cornell",

    name:
      "Cornell University",

    country:
      "United States",

    location:
      "Ithaca, New York",

    type:
      "private",

    majors: [
      "Computer Science",
      "Information Science",
      "Artificial Intelligence",
      "Engineering",
    ],

    officialWebsite:
      "https://www.cornell.edu/",

    admissionsWebsite:
      "https://admissions.cornell.edu/how-to-apply/first-year-applicants",

    currentCycle:
      "2026-27",

    deadlines: {

      early: {

        label:
          "Early Decision",

        date:
          "November 1",

        time:
          "11:59 PM applicant local time",

        status:
          "verified",

      },

      regular: {

        label:
          "Regular Decision",

        date:
          "January 2",

        time:
          "11:59 PM applicant local time",

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "Highly selective",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "See Cornell official cost information",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        true,

      note:
        "Cornell's aid policies vary by applicant circumstances and college; international applicants should verify the current policy directly.",

    },

    category:
      "reach",

    tags: [
      "Ivy League",
      "Computer Science",
      "Engineering",
      "Research",
    ],
  },


  // ==========================================================
  // GEORGIA TECH
  // ==========================================================

  {
    id:
      "georgia-tech",

    name:
      "Georgia Institute of Technology",

    country:
      "United States",

    location:
      "Atlanta, Georgia",

    type:
      "public",

    majors: [
      "Computer Science",
      "Artificial Intelligence",
      "Computer Engineering",
      "Data Science",
    ],

    officialWebsite:
      "https://www.gatech.edu/",

    admissionsWebsite:
      "https://admission.gatech.edu/first-year/deadlines",

    currentCycle:
      "2026-27",

    deadlines: {

      early1: {

        label:
          "Early Action 1",

        date:
          "October 15",

        time:
          "11:59 PM applicant time zone",

        status:
          "verified",

      },

      early2: {

        label:
          "Early Action 2",

        date:
          "November 2",

        time:
          "11:59 PM applicant time zone",

        status:
          "verified",

      },

      regular: {

        label:
          "Regular Decision",

        date:
          "January 6",

        time:
          "11:59 PM applicant time zone",

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "Highly selective",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "Varies by residency",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        false,

      note:
        "International students should verify scholarship and aid availability directly with Georgia Tech.",

    },

    category:
      "target",

    tags: [
      "STEM",
      "Computer Science",
      "Engineering",
      "Technology",
    ],
  },


  // ==========================================================
  // UIUC
  // ==========================================================

  {
    id:
      "uiuc",

    name:
      "University of Illinois Urbana-Champaign",

    country:
      "United States",

    location:
      "Champaign, Illinois",

    type:
      "public",

    majors: [
      "Computer Science",
      "Computer Engineering",
      "Data Science",
      "Artificial Intelligence",
    ],

    officialWebsite:
      "https://illinois.edu/",

    admissionsWebsite:
      "https://www.admissions.illinois.edu/apply/freshman/dates",

    currentCycle:
      "2026-27",

    deadlines: {

      early: {

        label:
          "Early Action",

        date:
          "November 1",

        time:
          "11:59 PM Central Time",

        status:
          "verified",

      },

      regular: {

        label:
          "Regular Decision",

        date:
          "January 5",

        time:
          "11:59 PM Central Time",

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "Competitive",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "Varies by program and residency",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        false,

      note:
        "International financial aid and merit opportunities should be verified directly.",

    },

    category:
      "target",

    tags: [
      "Computer Science",
      "AI",
      "Engineering",
      "Technology",
    ],
  },


  // ==========================================================
  // PURDUE
  // ==========================================================

  {
    id:
      "purdue",

    name:
      "Purdue University",

    country:
      "United States",

    location:
      "West Lafayette, Indiana",

    type:
      "public",

    majors: [
      "Computer Science",
      "Artificial Intelligence",
      "Computer Engineering",
      "Data Science",
    ],

    officialWebsite:
      "https://www.purdue.edu/",

    admissionsWebsite:
      "https://www.admissions.purdue.edu/apply/deadlines.php",

    currentCycle:
      "2026-27",

    deadlines: {

      early: {

        label:
          "Early Action",

        date:
          "November 1",

        time:
          "11:59 PM Eastern Time",

        status:
          "verified",

      },

      regular: {

        label:
          "Regular Decision",

        date:
          "January 15",

        time:
          "11:59 PM Eastern Time",

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "Competitive",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "Varies by residency",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        false,

      note:
        "Check Purdue's current international scholarship information directly.",

    },

    category:
      "target",

    tags: [
      "STEM",
      "Computer Science",
      "Engineering",
      "AI",
    ],
  },


  // ==========================================================
  // ARIZONA STATE
  // ==========================================================

  {
    id:
      "arizona-state",

    name:
      "Arizona State University",

    country:
      "United States",

    location:
      "Tempe, Arizona",

    type:
      "public",

    majors: [
      "Computer Science",
      "Artificial Intelligence",
      "Information Technology",
      "Data Science",
    ],

    officialWebsite:
      "https://www.asu.edu/",

    admissionsWebsite:
      "https://admission.asu.edu/apply/international/first-year",

    currentCycle:
      "2026-27",

    deadlines: {

      fall: {

        label:
          "Fall 2026 Priority Application Deadline",

        date:
          "January 15",

        time:
          null,

        status:
          "verified",

      },

      spring: {

        label:
          "Spring 2027 Priority Application Deadline",

        date:
          "November 1",

        time:
          null,

        status:
          "verified",

      },

    },

    acceptanceRate: {

      value:
        null,

      label:
        "More accessible",

      verified:
        false,

    },

    estimatedAnnualCost: {

      value:
        null,

      currency:
        "USD",

      label:
        "Varies by program and residency",

    },

    financialAid: {

      internationalStudents:
        true,

      needBased:
        false,

      note:
        "Scholarship eligibility for international students should be checked directly with ASU.",

    },

    category:
      "safety",

    tags: [
      "Computer Science",
      "Technology",
      "AI",
      "International Students",
    ],
  },


  // ==========================================================
  // ADDITIONAL REACH UNIVERSITIES
  // ==========================================================

  {
    id: "carnegie-mellon",
    name: "Carnegie Mellon University",
    country: "United States",
    location: "Pittsburgh, Pennsylvania",
    type: "private",
    majors: ["Computer Science", "Artificial Intelligence", "Computer Engineering", "Data Science"],
    officialWebsite: "https://www.cmu.edu/",
    admissionsWebsite: "https://www.cmu.edu/admission/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Extremely selective", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See Carnegie Mellon official cost information" },
    financialAid: { internationalStudents: true, needBased: true, note: "International applicants should verify current financial-aid and scholarship policies directly with Carnegie Mellon." },
    category: "reach",
    tags: ["Computer Science", "AI", "Technology", "Research"]
  },

  {
    id: "uc-berkeley",
    name: "University of California, Berkeley",
    country: "United States",
    location: "Berkeley, California",
    type: "public",
    majors: ["Computer Science", "Electrical Engineering and Computer Sciences", "Data Science", "Artificial Intelligence"],
    officialWebsite: "https://www.berkeley.edu/",
    admissionsWebsite: "https://admissions.berkeley.edu/apply-to-berkeley/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Highly selective", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See UC Berkeley official cost information" },
    financialAid: { internationalStudents: true, needBased: true, note: "International applicants should verify current financial-aid and scholarship availability directly with UC Berkeley." },
    category: "reach",
    tags: ["Computer Science", "Technology", "Research", "AI"]
  },

  {
    id: "michigan",
    name: "University of Michigan-Ann Arbor",
    country: "United States",
    location: "Ann Arbor, Michigan",
    type: "public",
    majors: ["Computer Science", "Computer Engineering", "Data Science", "Artificial Intelligence"],
    officialWebsite: "https://umich.edu/",
    admissionsWebsite: "https://admissions.umich.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Highly selective", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See University of Michigan official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship and financial-aid policies directly." },
    category: "reach",
    tags: ["Computer Science", "Engineering", "Research", "AI"]
  },

  {
    id: "ucla",
    name: "University of California, Los Angeles",
    country: "United States",
    location: "Los Angeles, California",
    type: "public",
    majors: ["Computer Science", "Computer Engineering", "Data Science", "Electrical Engineering"],
    officialWebsite: "https://www.ucla.edu/",
    admissionsWebsite: "https://admission.ucla.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Highly selective", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See UCLA official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current financial-aid and scholarship policies directly with UCLA." },
    category: "reach",
    tags: ["Computer Science", "Engineering", "Technology", "Research"]
  },

  {
    id: "nyu",
    name: "New York University",
    country: "United States",
    location: "New York, New York",
    type: "private",
    majors: ["Computer Science", "Data Science", "Computer Engineering", "Artificial Intelligence"],
    officialWebsite: "https://www.nyu.edu/",
    admissionsWebsite: "https://www.nyu.edu/admissions/undergraduate-admissions.html",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Highly selective", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See NYU official cost information" },
    financialAid: { internationalStudents: true, needBased: true, note: "International applicants should verify current financial-aid and scholarship policies directly with NYU." },
    category: "reach",
    tags: ["Computer Science", "Technology", "Data Science", "AI"]
  },

  // ==========================================================
  // ADDITIONAL TARGET UNIVERSITIES
  // ==========================================================

  {
    id: "northeastern",
    name: "Northeastern University",
    country: "United States",
    location: "Boston, Massachusetts",
    type: "private",
    majors: ["Computer Science", "Artificial Intelligence", "Data Science", "Computer Engineering"],
    officialWebsite: "https://www.northeastern.edu/",
    admissionsWebsite: "https://admissions.northeastern.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Highly selective", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See Northeastern official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current merit scholarship and financial-aid policies directly." },
    category: "target",
    tags: ["Computer Science", "AI", "Co-op", "Technology"]
  },

  {
    id: "umass-amherst",
    name: "University of Massachusetts Amherst",
    country: "United States",
    location: "Amherst, Massachusetts",
    type: "public",
    majors: ["Computer Science", "Data Science", "Artificial Intelligence", "Computer Engineering"],
    officialWebsite: "https://www.umass.edu/",
    admissionsWebsite: "https://www.umass.edu/admissions/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Competitive", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See UMass Amherst official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship policies directly with UMass Amherst." },
    category: "target",
    tags: ["Computer Science", "AI", "Data Science", "Research"]
  },

  {
    id: "wisconsin-madison",
    name: "University of Wisconsin-Madison",
    country: "United States",
    location: "Madison, Wisconsin",
    type: "public",
    majors: ["Computer Science", "Data Science", "Computer Engineering", "Artificial Intelligence"],
    officialWebsite: "https://www.wisc.edu/",
    admissionsWebsite: "https://admissions.wisc.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Competitive", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See UW-Madison official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship and aid policies directly." },
    category: "target",
    tags: ["Computer Science", "Research", "Engineering", "Data Science"]
  },

  {
    id: "minnesota-twin-cities",
    name: "University of Minnesota Twin Cities",
    country: "United States",
    location: "Minneapolis, Minnesota",
    type: "public",
    majors: ["Computer Science", "Computer Engineering", "Data Science", "Artificial Intelligence"],
    officialWebsite: "https://twin-cities.umn.edu/",
    admissionsWebsite: "https://admissions.tc.umn.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Competitive", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See University of Minnesota official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship opportunities directly." },
    category: "target",
    tags: ["Computer Science", "AI", "Engineering", "Research"]
  },

  {
    id: "rutgers-new-brunswick",
    name: "Rutgers University-New Brunswick",
    country: "United States",
    location: "New Brunswick, New Jersey",
    type: "public",
    majors: ["Computer Science", "Data Science", "Computer Engineering", "Artificial Intelligence"],
    officialWebsite: "https://newbrunswick.rutgers.edu/",
    admissionsWebsite: "https://admissions.rutgers.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "Competitive", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See Rutgers official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current merit scholarship and financial-aid policies directly." },
    category: "target",
    tags: ["Computer Science", "Technology", "Data Science", "Research"]
  },

  // ==========================================================
  // ADDITIONAL SAFER / LIKELY UNIVERSITIES
  // ==========================================================

  {
    id: "arizona",
    name: "University of Arizona",
    country: "United States",
    location: "Tucson, Arizona",
    type: "public",
    majors: ["Computer Science", "Data Science", "Artificial Intelligence", "Computer Engineering"],
    officialWebsite: "https://www.arizona.edu/",
    admissionsWebsite: "https://www.arizona.edu/admissions/undergraduate/international",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See University of Arizona official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International students should verify current scholarship eligibility directly with the University of Arizona." },
    category: "safety",
    tags: ["Computer Science", "International Students", "AI", "Research"]
  },

  {
    id: "iowa-state",
    name: "Iowa State University",
    country: "United States",
    location: "Ames, Iowa",
    type: "public",
    majors: ["Computer Science", "Software Engineering", "Artificial Intelligence", "Computer Engineering"],
    officialWebsite: "https://www.iastate.edu/",
    admissionsWebsite: "https://www.iastate.edu/admission-and-aid/admissions/international-students/international-undergraduate-application-information",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See Iowa State official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International students should verify current scholarship options directly with Iowa State." },
    category: "safety",
    tags: ["Computer Science", "Engineering", "STEM", "International Students"]
  },

  {
    id: "usf",
    name: "University of South Florida",
    country: "United States",
    location: "Tampa, Florida",
    type: "public",
    majors: ["Computer Science", "Information Technology", "Data Science", "Artificial Intelligence"],
    officialWebsite: "https://www.usf.edu/",
    admissionsWebsite: "https://www.usf.edu/admissions/international/admission-information/undergraduate/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See USF official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship policies directly with USF." },
    category: "safety",
    tags: ["Computer Science", "Technology", "Data Science", "International Students"]
  },

  {
    id: "indiana-bloomington",
    name: "Indiana University Bloomington",
    country: "United States",
    location: "Bloomington, Indiana",
    type: "public",
    majors: ["Computer Science", "Informatics", "Data Science", "Artificial Intelligence"],
    officialWebsite: "https://bloomington.iu.edu/",
    admissionsWebsite: "https://bloomington.iu.edu/admissions/apply/international/freshman/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See IU Bloomington official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship opportunities directly with IU Bloomington." },
    category: "safety",
    tags: ["Computer Science", "Informatics", "Data Science", "International Students"]
  },

  {
    id: "michigan-state",
    name: "Michigan State University",
    country: "United States",
    location: "East Lansing, Michigan",
    type: "public",
    majors: ["Computer Science", "Data Science", "Computer Engineering", "Artificial Intelligence"],
    officialWebsite: "https://msu.edu/",
    admissionsWebsite: "https://admissions.msu.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See Michigan State official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current merit scholarship policies directly with Michigan State." },
    category: "safety",
    tags: ["Computer Science", "Engineering", "Technology", "International Students"]
  },

  {
    id: "kansas",
    name: "University of Kansas",
    country: "United States",
    location: "Lawrence, Kansas",
    type: "public",
    majors: ["Computer Science", "Data Science", "Computer Engineering", "Artificial Intelligence"],
    officialWebsite: "https://www.ku.edu/",
    admissionsWebsite: "https://admissions.ku.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See University of Kansas official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current international scholarship opportunities directly with KU." },
    category: "safety",
    tags: ["Computer Science", "Engineering", "Data Science", "International Students"]
  },

  {
    id: "cincinnati",
    name: "University of Cincinnati",
    country: "United States",
    location: "Cincinnati, Ohio",
    type: "public",
    majors: ["Computer Science", "Information Technology", "Computer Engineering", "Data Science"],
    officialWebsite: "https://www.uc.edu/",
    admissionsWebsite: "https://www.uc.edu/admissions.html",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See University of Cincinnati official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship availability directly with the University of Cincinnati." },
    category: "safety",
    tags: ["Computer Science", "Co-op", "Technology", "Engineering"]
  },

  {
    id: "temple",
    name: "Temple University",
    country: "United States",
    location: "Philadelphia, Pennsylvania",
    type: "public",
    majors: ["Computer Science", "Information Science and Technology", "Data Science", "Computer Engineering"],
    officialWebsite: "https://www.temple.edu/",
    admissionsWebsite: "https://admissions.temple.edu/",
    currentCycle: "2026-27",
    deadlines: {},
    acceptanceRate: { value: null, label: "More accessible", verified: false },
    estimatedAnnualCost: { value: null, currency: "USD", label: "See Temple official cost information" },
    financialAid: { internationalStudents: true, needBased: false, note: "International applicants should verify current scholarship policies directly with Temple." },
    category: "safety",
    tags: ["Computer Science", "Technology", "Data Science", "International Students"]
  },

];


// ============================================================
// SCHOLARSHIP REFERENCE DATABASE
// ============================================================

const SCHOLARSHIPS = [

  {
    id:
      "educationusa",

    name:
      "EducationUSA Opportunity Funds",

    organization:
      "EducationUSA",

    awardAmount:
      "Varies",

    eligibility:
      "Eligible students with financial need and strong potential; availability depends on country and program.",

    deadline:
      "Varies by country",

    website:
      "https://educationusa.state.gov/",
  },

  {
    id:
      "university-financial-aid",

    name:
      "University-Based Financial Aid",

    organization:
      "Participating U.S. Universities",

    awardAmount:
      "Varies",

    eligibility:
      "Depends on university, applicant profile, citizenship and demonstrated financial need.",

    deadline:
      "Usually tied to admission and financial-aid deadlines",

    website:
      "https://studentaid.gov/",
  },

  {
    id:
      "questbridge",

    name:
      "QuestBridge National College Match",

    organization:
      "QuestBridge",

    awardAmount:
      "Varies",

    eligibility:
      "Primarily designed for high-achieving students with significant financial need; eligibility requirements apply.",

    deadline:
      "Varies by annual cycle",

    website:
      "https://www.questbridge.org/",
  },

  {
    id:
      "college-board-scholarships",

    name:
      "BigFuture Scholarships",

    organization:
      "College Board",

    awardAmount:
      "Varies",

    eligibility:
      "Eligibility varies by individual scholarship and student circumstances.",

    deadline:
      "Varies",

    website:
      "https://bigfuture.collegeboard.org/",
  },

  {
    id:
      "international-scholarships",

    name:
      "International Student Scholarship Programs",

    organization:
      "EducationUSA / Participating Scholarship Providers",

    awardAmount:
      "Varies",

    eligibility:
      "Eligibility depends on the specific university or scholarship provider.",

    deadline:
      "Varies",

    website:
      "https://educationusa.state.gov/",
  },

];


// ============================================================
// HELPERS
// ============================================================

function cleanJSON(text) {

  if (
    !text ||
    typeof text !== "string"
  ) {

    throw new Error(
      "Gemini returned an empty response."
    );

  }

  let cleaned =
    text.trim();

  cleaned =
    cleaned
      .replace(
        /^```json\s*/i,
        ""
      )
      .replace(
        /^```\s*/i,
        ""
      )
      .replace(
        /\s*```$/i,
        ""
      )
      .trim();

  const firstBrace =
    cleaned.indexOf("{");

  const lastBrace =
    cleaned.lastIndexOf("}");

  if (
    firstBrace === -1 ||
    lastBrace === -1 ||
    lastBrace <= firstBrace
  ) {

    throw new Error(
      "No valid JSON object found in Gemini response."
    );

  }

  cleaned =
    cleaned.slice(
      firstBrace,
      lastBrace + 1
    );

  try {

    return JSON.parse(
      cleaned
    );

  } catch (error) {

    console.error(
      "Gemini JSON parse error:",
      error.message
    );

    console.error(
      "Raw Gemini response:",
      cleaned
    );

    throw new Error(
      "Gemini returned malformed JSON."
    );

  }
}


function asArray(value) {

  return Array.isArray(value)
    ? value
    : [];

}


function clampNumber(
  value,
  min,
  max
) {

  const number =
    Number(value);

  if (
    Number.isNaN(number) ||
    !Number.isFinite(number)
  ) {

    return 0;

  }

  return Math.max(
    min,
    Math.min(
      max,
      Math.round(number)
    )
  );

}


function findUniversity(
  id
) {

  if (!id) {
    return null;
  }

  return UNIVERSITIES.find(
    (university) =>
      university.id
        .toLowerCase() ===
      String(id)
        .trim()
        .toLowerCase()
  ) || null;

}


// ============================================================
// DEADLINE HELPERS
// ============================================================

function getPrimaryDeadline(
  university
) {

  if (
    !university?.deadlines
  ) {

    return null;

  }

  if (
    university.deadlines.regular
  ) {

    return university
      .deadlines
      .regular;

  }

  if (
    university.deadlines.early
  ) {

    return university
      .deadlines
      .early;

  }

  if (
    university.deadlines.early2
  ) {

    return university
      .deadlines
      .early2;

  }

  if (
    university.deadlines.fall
  ) {

    return university
      .deadlines
      .fall;

  }

  return (
    Object.values(
      university.deadlines
    )[0] || null
  );

}


function getDeadlineOptions(
  university
) {

  if (
    !university?.deadlines
  ) {

    return [];

  }

  return Object.values(
    university.deadlines
  )
    .filter(Boolean)
    .map(
      (deadline) => ({
        label:
          deadline.label,

        date:
          deadline.date,

        time:
          deadline.time,

        status:
          deadline.status,
      })
    );

}


// ============================================================
// BUILD VERIFIED UNIVERSITY OBJECT
// ============================================================

function buildUniversityRecommendation(
  aiUniversity
) {

  const university =
    findUniversity(
      aiUniversity?.universityId
    );

  if (!university) {

    return null;

  }

  const primaryDeadline =
    getPrimaryDeadline(
      university
    );

  const deadlineOptions =
    getDeadlineOptions(
      university
    );

  const deadlineStatus =
    primaryDeadline?.status ===
    "verified"
      ? "verified"
      : "not_yet_verified";

  return {

    universityId:
      university.id,

    name:
      university.name,

    location:
      university.location ||
      university.country ||
      "United States",

    fitScore:
      clampNumber(
        aiUniversity.fitScore,
        0,
        100
      ),

    estimatedChance:
      clampNumber(
        aiUniversity.estimatedChance,
        0,
        100
      ),

    admissionDifficulty:
      aiUniversity.admissionDifficulty ||
      university.acceptanceRate?.label ||
      "Competitive",

    whyItFits:
      asArray(
        aiUniversity.whyItFits
      ).slice(0, 4),

    // --------------------------------------------------------
    // DEADLINE
    // --------------------------------------------------------

    deadlineLabel:
      primaryDeadline?.label ||
      "Application deadline",

    deadlineDate:
      primaryDeadline?.date ||
      null,

    deadlineTime:
      primaryDeadline?.time ||
      null,

    deadlineStatus:
      deadlineStatus,

    deadlineCycle:
      university.currentCycle,

    deadlineNote:
      deadlineStatus ===
      "verified"

        ? `Verified reference-cycle information for ${university.currentCycle}. This is not automatically your future application-cycle deadline.`

        : "The future application-cycle deadline has not yet been officially published.",

    deadlineOptions:
      deadlineOptions,

    // --------------------------------------------------------
    // VERIFIED LINKS
    // --------------------------------------------------------

    officialWebsite:
      university
        .officialWebsite ||
      "",

    admissionsWebsite:
      university
        .admissionsWebsite ||
      "",

    // --------------------------------------------------------
    // VERIFIED FINANCIAL INFORMATION
    // --------------------------------------------------------

    financialAidNote:
      university
        .financialAid
        ?.note ||
      "Check the university's official financial-aid information.",

    estimatedAnnualCost:
      university
        .estimatedAnnualCost
        ?.label ||
      "See the university's official cost information.",
  };

}


// ============================================================
// SCHOLARSHIP
// ============================================================

function buildScholarshipRecommendation(
  aiScholarship
) {

  if (
    !aiScholarship?.id
  ) {

    return null;

  }

  const scholarship =
    SCHOLARSHIPS.find(
      (item) =>
        item.id
          .toLowerCase() ===
        String(
          aiScholarship.id
        )
          .trim()
          .toLowerCase()
    );

  if (!scholarship) {

    return null;

  }

  return {

    id:
      scholarship.id,

    scholarshipId:
      scholarship.id,

    name:
      scholarship.name,

    organization:
      scholarship.organization ||
      "Scholarship provider",

    awardAmount:
      scholarship.awardAmount,

    amount:
      scholarship.awardAmount,

    eligibility:
      scholarship.eligibility,

    deadline:
      scholarship.deadline,

    officialWebsite:
      scholarship.website,

    link:
      scholarship.website,

    whyItMatches:
      aiScholarship
        .whyItMatches ||
      "This opportunity may be relevant based on the student's profile.",

    match:
      clampNumber(
        aiScholarship.match,
        0,
        100
      ),

  };

}


// ============================================================
// REMOVE DUPLICATES
// ============================================================

function uniqueUniversities(
  universities
) {

  const seen =
    new Set();

  return universities.filter(
    (university) => {

      if (!university) {

        return false;

      }

      if (
        seen.has(
          university
            .universityId
        )
      ) {

        return false;

      }

      seen.add(
        university
          .universityId
      );

      return true;

    }
  );

}


// ============================================================
// FALLBACK UNIVERSITY SCORING
// ============================================================
//
// Gemini normally supplies fitScore and estimatedChance.
// These fallback values are ONLY used when Gemini returns
// fewer than 3 valid universities in a required category.
//
// fitScore = profile fit, not admission probability.
// estimatedChance = conservative advisory estimate, not a
// guarantee.
//
// This allows the application to always show 3 Reach,
// 3 Target and 3 Safety/Likely options without inventing
// universities.
// ============================================================

function calculateFallbackFitScore(
  university,
  profile
) {

  let score = 60;

  const major =
    String(
      profile?.major || ""
    )
      .trim()
      .toLowerCase();

  const majorMatches =
    asArray(
      university.majors
    ).some(
      (item) =>
        String(item)
          .toLowerCase()
          .includes(major) ||
        major.includes(
          String(item)
            .toLowerCase()
        )
    );

  if (majorMatches) {
    score += 18;
  }

  const dreamUniversities = [
    profile?.dreamUniversity,
    profile?.dreamUniversity2,
    profile?.dreamUniversity3,
  ]
    .filter(Boolean)
    .map(
      (value) =>
        String(value)
          .toLowerCase()
          .trim()
    );

  const universityName =
    String(
      university.name || ""
    ).toLowerCase();

  if (
    dreamUniversities.some(
      (dream) =>
        dream &&
        (
          universityName.includes(dream) ||
          dream.includes(universityName)
        )
    )
  ) {
    score += 10;
  }

  const sat =
    Number(
      profile?.sat
    );

  if (
    Number.isFinite(sat)
  ) {

    if (sat >= 1500) {
      score += 5;
    } else if (sat >= 1400) {
      score += 3;
    }

  }

  const percentage =
    Number(
      profile?.percentage
    );

  if (
    Number.isFinite(
      percentage
    )
  ) {

    if (
      percentage >= 90
    ) {
      score += 5;
    } else if (
      percentage >= 85
    ) {
      score += 3;
    } else if (
      percentage < 70
    ) {
      score -= 5;
    }

  }

  if (
    profile?.financialAid &&
    String(
      profile.financialAid
    ).toLowerCase() !==
      "no"
  ) {

    if (
      university
        ?.financialAid
        ?.needBased
    ) {
      score += 5;
    }

  }

  if (
    university
      ?.financialAid
      ?.internationalStudents
  ) {
    score += 2;
  }

  return clampNumber(
    score,
    55,
    95
  );

}


function calculateFallbackChance(
  category,
  profile
) {

  let score;

  if (
    category ===
    "reach"
  ) {
    score = 5;
  } else if (
    category ===
    "target"
  ) {
    score = 30;
  } else {
    score = 65;
  }

  const sat =
    Number(
      profile?.sat
    );

  if (
    Number.isFinite(sat)
  ) {

    if (sat >= 1500) {
      score += 5;
    } else if (sat >= 1400) {
      score += 3;
    } else if (sat < 1200) {
      score -= 5;
    }

  }

  const percentage =
    Number(
      profile?.percentage
    );

  if (
    Number.isFinite(
      percentage
    )
  ) {

    if (
      percentage >= 90
    ) {
      score += 5;
    } else if (
      percentage >= 85
    ) {
      score += 2;
    } else if (
      percentage < 70
    ) {
      score -= 5;
    }

  }

  return clampNumber(
    score,
    1,
    85
  );

}


function buildFallbackUniversity(
  university,
  profile
) {

  const fitScore =
    calculateFallbackFitScore(
      university,
      profile
    );

  const estimatedChance =
    calculateFallbackChance(
      university.category,
      profile
    );

  const major =
    profile?.major ||
    "your intended field";

  const categoryLabel =
    university.category ===
    "safety"
      ? "safety / likely"
      : university.category;

  return {

    universityId:
      university.id,

    name:
      university.name,

    location:
      university.location ||
      university.country ||
      "United States",

    fitScore,

    estimatedChance,

    admissionDifficulty:
      university
        ?.acceptanceRate
        ?.label ||
      (
        university.category ===
        "safety"
          ? "More accessible"
          : university.category ===
            "target"
            ? "Competitive"
            : "Highly selective"
      ),

    whyItFits: [
      `Strong academic alignment with ${major}.`,
      `Provides a ${categoryLabel} option within a balanced application strategy.`,
      university
        ?.financialAid
        ?.internationalStudents
        ? "Has information or support relevant to international applicants."
        : "Review international applicant requirements carefully before applying.",
    ],

    deadlineLabel:
      getPrimaryDeadline(
        university
      )?.label ||
      "Application deadline",

    deadlineDate:
      getPrimaryDeadline(
        university
      )?.date ||
      null,

    deadlineTime:
      getPrimaryDeadline(
        university
      )?.time ||
      null,

    deadlineStatus:
      getPrimaryDeadline(
        university
      )?.status ===
      "verified"
        ? "verified"
        : "not_yet_verified",

    deadlineCycle:
      university.currentCycle,

    deadlineNote:
      getPrimaryDeadline(
        university
      )?.status ===
      "verified"

        ? `Verified reference-cycle information for ${university.currentCycle}. This is not automatically your future application-cycle deadline.`

        : "The future application-cycle deadline has not yet been officially published.",

    deadlineOptions:
      getDeadlineOptions(
        university
      ),

    officialWebsite:
      university
        .officialWebsite ||
      "",

    admissionsWebsite:
      university
        .admissionsWebsite ||
      "",

    financialAidNote:
      university
        ?.financialAid
        ?.note ||
      "Check the university's official financial-aid information.",

    estimatedAnnualCost:
      university
        ?.estimatedAnnualCost
        ?.label ||
      "See the university's official cost information.",

  };

}


function ensureUniversityCategoryCoverage(
  selected,
  category,
  profile,
  usedIds
) {

  const result = [
    ...selected,
  ];

  const candidates =
    UNIVERSITIES
      .filter(
        (university) =>
          university.category ===
            category &&
          !usedIds.has(
            university.id
          )
      )
      .sort(
        (a, b) =>
          calculateFallbackFitScore(
            b,
            profile
          ) -
          calculateFallbackFitScore(
            a,
            profile
          )
      );

  while (
    result.length < 3 &&
    candidates.length > 0
  ) {

    const candidate =
      candidates.shift();

    const fallback =
      buildFallbackUniversity(
        candidate,
        profile
      );

    result.push(
      fallback
    );

    usedIds.add(
      candidate.id
    );

  }

  return result.slice(
    0,
    3
  );

}


// ============================================================
// SANITIZE REPORT
// ============================================================

function sanitizeRecommendations(
  report,
  profile
) {

  if (
    !report ||
    typeof report !== "object"
  ) {

    throw new Error(
      "Invalid AI recommendation report."
    );

  }

  const initialReach =
    uniqueUniversities(

      asArray(
        report.reach
      )

        .map(
          buildUniversityRecommendation
        )

        .filter(Boolean)

    ).slice(0, 3);


  const initialTarget =
    uniqueUniversities(

      asArray(
        report.target
      )

        .map(
          buildUniversityRecommendation
        )

        .filter(Boolean)

    ).slice(0, 3);


  const initialSafety =
    uniqueUniversities(

      asArray(
        report.safety
      )

        .map(
          buildUniversityRecommendation
        )

        .filter(Boolean)

    ).slice(0, 3);


  const usedUniversityIds =
    new Set([
      ...initialReach.map(
        (university) =>
          university.universityId
      ),
      ...initialTarget.map(
        (university) =>
          university.universityId
      ),
      ...initialSafety.map(
        (university) =>
          university.universityId
      ),
    ]);


  const reach =
    ensureUniversityCategoryCoverage(
      initialReach,
      "reach",
      profile,
      usedUniversityIds
    );


  const target =
    ensureUniversityCategoryCoverage(
      initialTarget,
      "target",
      profile,
      usedUniversityIds
    );


  const safety =
    ensureUniversityCategoryCoverage(
      initialSafety,
      "safety",
      profile,
      usedUniversityIds
    );


  const scholarships =
    asArray(
      report.scholarships
    )

      .map(
        buildScholarshipRecommendation
      )

      .filter(Boolean)

      .slice(0, 5);  const actionPlan =
    asArray(
      report.actionPlan
    )

      .slice(0, 8)

      .map(
        (
          action,
          index
        ) => ({

          priority:
            Number(
              action.priority
            ) ||
            index + 1,

          title:
            action.title ||
            `Recommended Action ${
              index + 1
            }`,

          description:
            action.description ||
            "",

          category:
            action.category ||
            "Admissions",

        })
      );


  // ----------------------------------------------------------
  // BEST MATCH
  // ----------------------------------------------------------

  let bestMatch =
    null;


  if (
    report
      .bestMatch
      ?.universityId
  ) {

    const verified =
      findUniversity(
        report
          .bestMatch
          .universityId
      );

    if (verified) {

      bestMatch = {

        universityId:
          verified.id,

        name:
          verified.name,

        whyItIsBestFit:
          asArray(
            report
              .bestMatch
              .whyItIsBestFit
          ).slice(0, 4),

        estimatedChance:
          clampNumber(
            report
              .bestMatch
              .estimatedChance,
            0,
            100
          ),

        fitScore:
          clampNumber(
            report
              .bestMatch
              .fitScore,
            0,
            100
          ),

      };

    }

  }


  // ----------------------------------------------------------
  // FALLBACK BEST MATCH
  // ----------------------------------------------------------

  if (!bestMatch) {

    const allUniversities = [
      ...reach,
      ...target,
      ...safety,
    ];

    if (
      allUniversities.length >
      0
    ) {

      const highest =
        [...allUniversities]
          .sort(
            (a, b) =>
              b.fitScore -
              a.fitScore
          )[0];

      bestMatch = {

        universityId:
          highest.universityId,

        name:
          highest.name,

        whyItIsBestFit:
          highest.whyItFits ||
          [],

        estimatedChance:
          highest.estimatedChance,

        fitScore:
          highest.fitScore,

      };

    }

  }


  return {

    overallAssessment:
      report
        .overallAssessment ||
      "",

    strengths:
      asArray(
        report.strengths
      ).slice(0, 5),

    weaknesses:
      asArray(
        report.weaknesses
      ).slice(0, 5),

    competitiveness:
      report.competitiveness ||
      "",

    reach,

    target,

    safety,

    scholarships,

    actionPlan,

    bestMatch,

  };

}


// ============================================================
// VALIDATION
// ============================================================

function validateRecommendationReport(
  report
) {

  const problems =
    [];

  if (
    !Array.isArray(
      report.reach
    ) ||
    report.reach.length < 3
  ) {

    problems.push(
      "AI did not return 3 reach universities."
    );

  }

  if (
    !Array.isArray(
      report.target
    ) ||
    report.target.length < 3
  ) {

    problems.push(
      "AI did not return 3 target universities."
    );

  }

  if (
    !Array.isArray(
      report.safety
    ) ||
    report.safety.length < 3
  ) {

    problems.push(
      "AI did not return 3 safety universities."
    );

  }

  if (
    Array.isArray(
      report.scholarships
    )
  ) {

    report.scholarships.forEach(
      (scholarship, index) => {

        const match =
          Number(
            scholarship?.match
          );

        if (
          !Number.isFinite(match) ||
          match < 0 ||
          match > 100
        ) {

          problems.push(
            `Scholarship ${index + 1} has an invalid match score.`
          );

        }

      }
    );

  }

  if (
    !Array.isArray(
      report.actionPlan
    ) ||
    report.actionPlan.length < 8
  ) {

    problems.push(
      "AI did not return 8 action-plan items."
    );

  }

  return problems;

}


// ============================================================
// AI PROMPT
// ============================================================

function buildPrompt(
  profile
) {

  const universityChoices =
    UNIVERSITIES.map(
      (university) => ({

        id:
          university.id,

        name:
          university.name,

        category:
          university.category,

        majors:
          university.majors,

        tags:
          university.tags,

      })
    );


  const scholarshipChoices =
    SCHOLARSHIPS.map(
      (scholarship) => ({

        id:
          scholarship.id,

        name:
          scholarship.name,

      })
    );


  return `

You are EduBridgeAI's premium university admissions intelligence engine.

Create a personalized US undergraduate application strategy.

IMPORTANT ARCHITECTURE RULE:

The backend owns verified university facts.

You MUST NOT generate or copy:

- deadlines
- deadline times
- URLs
- university locations
- tuition
- financial-aid policies
- acceptance rates

You ONLY select university IDs and provide personalization.

==================================================
STUDENT PROFILE
==================================================

Name:
${profile?.fullName || "Unknown"}

Current Class:
${profile?.currentClass || profile?.grade || "Unknown"}

Country:
${profile?.country || "Unknown"}

Target Country:
${profile?.studyCountry || "United States"}

Major:
${profile?.major || "Unknown"}

Academic Percentage:
${profile?.percentage || "Unknown"}

GPA:
${profile?.gpa || "Not Provided"}

SAT:
${profile?.sat || "Not Provided"}

Graduation Year:
${profile?.graduationYear || "Not Provided"}

Dream University:
${profile?.dreamUniversity || "Not Provided"}

Dream University 2:
${profile?.dreamUniversity2 || "Not Provided"}

Dream University 3:
${profile?.dreamUniversity3 || "Not Provided"}

Family Income:
${profile?.income || "Not Provided"}

Financial Aid:
${profile?.financialAid || "Not Provided"}

Extracurricular Activities:
${profile?.extracurriculars || "Not Provided"}

Student Bio:
${profile?.bio || "Not Provided"}


==================================================
AVAILABLE UNIVERSITY IDs
==================================================

${JSON.stringify(
  universityChoices,
  null,
  2
)}


==================================================
AVAILABLE SCHOLARSHIP IDs
==================================================

${JSON.stringify(
  scholarshipChoices,
  null,
  2
)}


==================================================
SCHOLARSHIP RULES
==================================================

Do NOT invent scholarship names, IDs, award amounts,
deadlines, eligibility requirements or websites.

You may ONLY select scholarships from the verified
scholarship reference list supplied above.

For each selected scholarship return:

- id
- match
- whyItMatches

The "match" field must be an integer from 0 to 100.
It represents how well the scholarship appears to fit
this student's profile. It is NOT the probability of
receiving the scholarship.

If no verified scholarship is appropriate, return an
empty scholarships array.

==================================================
TASK
==================================================

Return:

- exactly 3 reach universities
- exactly 3 target universities
- exactly 3 safety universities
- up to 5 scholarships
- exactly 8 action-plan recommendations
- 1 best overall match

The Reach, Target and Safety arrays are mandatory.

Each category MUST contain 3 DISTINCT university IDs.

Every selected university ID MUST exist in the verified
university dataset above and MUST belong to the matching
verified category.

Do not use placeholders.
Do not repeat universities.

Before returning the JSON, verify that all three university arrays contain exactly 3 DISTINCT university IDs and that every selected ID belongs to the correct verified category.

Do not repeat universities.

CATEGORY COVERAGE IS MANDATORY:

- Reach: choose exactly 3 universities whose verified category is "reach".
- Target: choose exactly 3 universities whose verified category is "target".
- Safety: choose exactly 3 universities whose verified category is "safety".

Never place a reach university in target or safety.
Never place a target university in reach or safety.
Never place a safety university in reach or target.

Prefer a diverse list within each category rather than repeating similar institutions.

Choose based on:

- academic profile
- intended major
- SAT
- extracurricular activities
- goals
- financial circumstances
- international status
- dream universities

Do not invent achievements.

Do not guarantee admission.

estimatedChance:

A conservative advisory estimate from 0 to 100.

fitScore:

A profile-fit score from 0 to 100.

It is NOT an admission probability.


==================================================
RETURN ONLY JSON
==================================================

Use EXACTLY this structure:

{
  "overallAssessment": "",

  "strengths": [],

  "weaknesses": [],

  "competitiveness": "",

  "reach": [
    {
      "universityId": "",
      "fitScore": 0,
      "estimatedChance": 0,
      "admissionDifficulty": "",
      "whyItFits": []
    }
  ],

  "target": [
    {
      "universityId": "",
      "fitScore": 0,
      "estimatedChance": 0,
      "admissionDifficulty": "",
      "whyItFits": []
    }
  ],

  "safety": [
    {
      "universityId": "",
      "fitScore": 0,
      "estimatedChance": 0,
      "admissionDifficulty": "",
      "whyItFits": []
    }
  ],

  "scholarships": [
    {
      "id": "",
      "match": 0,
      "whyItMatches": ""
    }
  ],

  "actionPlan": [
    {
      "priority": 1,
      "title": "",
      "description": "",
      "category": ""
    }
  ],

  "bestMatch": {
    "universityId": "",
    "whyItIsBestFit": [],
    "estimatedChance": 0,
    "fitScore": 0
  }
}

Do not output Markdown.

Do not output code fences.

Do not output explanations outside the JSON.

Be honest.

Be conservative.

Never fabricate.

Never invent achievements.

Never guarantee admission.

`;


}


// ============================================================
// ROUTE
// ============================================================

router.post(
  "/",
  async (req, res) => {

    console.log(
      "===================================="
    );

    console.log(
      "🎓 COLLEGE RECOMMENDATION REQUEST"
    );

    console.log(
      "====================================");


    try {

      const {
        profile,
      } = req.body;


      // ------------------------------------------------------
      // PROFILE CHECK
      // ------------------------------------------------------

      if (!profile) {

        return res.status(
          400
        ).json({

          success:
            false,

          error:
            "Student profile is required.",

        });

      }


      // ------------------------------------------------------
      // PROMPT
      // ------------------------------------------------------

      const prompt =
        buildPrompt(
          profile
        );


      // ------------------------------------------------------
      // GEMINI
      // ------------------------------------------------------

      const response =
        await generateContent(
          prompt,
          {

            responseMimeType:
              "application/json",

            temperature:
              0.15,

            maxOutputTokens:
              12000,

            retries:
              3,

          }
        );


      console.log(
        "🤖 Gemini model:",
        response?.model
      );


      // ------------------------------------------------------
      // EMPTY RESPONSE
      // ------------------------------------------------------

      if (
        !response ||
        !response.text
      ) {

        return res.status(
          502
        ).json({

          success:
            false,

          error:
            "The AI returned an empty recommendation response.",

        });

      }


      // ------------------------------------------------------
      // PARSE
      // ------------------------------------------------------

      let report;


      try {

        report =
          cleanJSON(
            response.text
          );

      } catch (parseError) {

        console.error(
          "❌ Gemini JSON parsing failed:"
        );

        console.error(
          parseError.message
        );

        console.error(
          "Gemini raw response:"
        );

        console.error(
          response.text
        );


        return res.status(
          502
        ).json({

          success:
            false,

          error:
            "The AI returned an invalid recommendation format.",

          details:
            "The recommendation engine returned malformed JSON. Please try again.",

        });

      }


      // ------------------------------------------------------
      // VALIDATE AI STRUCTURE
      // ------------------------------------------------------

      const validationProblems =
        validateRecommendationReport(
          report
        );


      if (
        validationProblems.length
      ) {

        console.warn(
          "⚠️ Recommendation validation warnings:",
          validationProblems
        );

      }


      // ------------------------------------------------------
      // SANITIZE
      // ------------------------------------------------------

      const sanitized =
        sanitizeRecommendations(
          report
        );


      // ------------------------------------------------------
      // CATEGORY COVERAGE
      // ------------------------------------------------------

      console.log(
        `🎓 Final university coverage: Reach=${sanitized.reach.length}, Target=${sanitized.target.length}, Safety=${sanitized.safety.length}`
      );

      console.log(
        `💰 Final verified scholarships: ${sanitized.scholarships.length}`
      );


      // ------------------------------------------------------
      // FINAL SAFETY CHECK
      // ------------------------------------------------------

      if (

        sanitized.reach.length ===
          0 &&

        sanitized.target.length ===
          0 &&

        sanitized.safety.length ===
          0

      ) {

        return res.status(
          502
        ).json({

          success:
            false,

          error:
            "The AI did not select any valid universities from the verified dataset.",

        });

      }


      // ------------------------------------------------------
      // RETURN
      // ------------------------------------------------------

      return res.status(
        200
      ).json({

        success:
          true,

        generatedAt:
          new Date().toISOString(),

        model:
          response.model,

        dataSource: {

          universities:
            "EduBridgeAI verified university dataset",

          scholarships:
            "EduBridgeAI scholarship reference dataset",

          ai:
            "Gemini personalization engine",

        },

        recommendations:
          sanitized,

      });


    } catch (error) {

      console.error(
        "===================================="
      );

      console.error(
        "❌ COLLEGE RECOMMENDATION ERROR"
      );

      console.error(
        error
      );

      console.error(
        "===================================="
      );


      return res.status(
        500
      ).json({

        success:
          false,

        error:
          error.message ||
          "Unable to generate college recommendations.",

      });

    }

  }
);


module.exports =
  router;
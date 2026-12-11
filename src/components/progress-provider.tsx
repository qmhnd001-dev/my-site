"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  allSkills,
  totalQuestions,
  type CurriculumSkill,
} from "@/data/curriculum";

const STORAGE_KEY = "rakz-progress-v2";

type AnswerMap = Record<string, number>;

interface ProgressState {
  answers: AnswerMap;
  correctMap: AnswerMap;
  solvedIds: string[];
  bookmarks: string[];
  dailyAnswered: number;
  dailyDate: string;
  batteryBonus: number;
  distractions: number;
  examDate: string;
  studentName: string;
  studentEmail: string;
  examType: string;
  welcomeComplete: boolean;
  hydrated: boolean;
}

interface SkillStats {
  answered: number;
  correct: number;
  mastery: number;
}

export interface WelcomeDetails {
  name: string;
  email: string;
  examType: string;
  examDate: string;
}

interface ProgressContextValue {
  answers: AnswerMap;
  solvedIds: string[];
  bookmarks: string[];
  missedIds: string[];
  distractions: number;
  examDate: string;
  studentName: string;
  studentEmail: string;
  examType: string;
  welcomeComplete: boolean;
  hydrated: boolean;
  welcomeOpen: boolean;
  openWelcome: () => void;
  closeWelcome: () => void;
  completeWelcome: (details: WelcomeDetails) => void;
  readiness: number;
  totalAnswered: number;
  totalCorrect: number;
  dailyAnswered: number;
  focusBattery: number;
  completedSkills: number;
  recordAnswer: (
    skillId: string,
    questionId: string,
    selectedIndex: number,
    correctIndex?: number,
  ) => void;
  markSolved: (ids: string | string[]) => void;
  toggleBookmark: (questionId: string) => void;
  resetSkill: (skillId: string) => void;
  resetSolved: () => void;
  resetAll: () => void;
  addFocusCharge: (points: number) => void;
  registerDistraction: () => void;
  setExamDate: (date: string) => void;
  getSkillStats: (skill: CurriculumSkill) => SkillStats;
}

const starterAnswers: AnswerMap = {
  "kommi-ratios-q1": 1,
  "kommi-ratios-q2": 3,
  "kommi-ratios-q3": 0,
  "kommi-averages-q1": 1,
  "kommi-averages-q2": 1,
  "lafzi-analogy-q1": 1,
  "lafzi-analogy-q2": 1,
  "lafzi-analogy-q3": 0,
  "tahsili-functions-q1": 3,
  "tahsili-functions-q2": 1,
};

const starterCorrectMap: AnswerMap = Object.fromEntries(
  allSkills.flatMap((skill) =>
    skill.questions.map((question) => [question.id, question.correctIndex]),
  ),
);

const initialState = (): ProgressState => ({
  answers: { ...starterAnswers },
  correctMap: { ...starterCorrectMap },
  solvedIds: Object.keys(starterAnswers),
  bookmarks: [],
  dailyAnswered: 4,
  dailyDate: "",
  batteryBonus: 0,
  distractions: 0,
  examDate: "",
  studentName: "",
  studentEmail: "",
  examType: "",
  welcomeComplete: false,
  hydrated: false,
});

const ProgressContext = createContext<ProgressContextValue | null>(null);

function isAnswerMap(value: unknown): value is AnswerMap {
  if (typeof value !== "object" || value === null) return false;
  return Object.values(value).every((item) => typeof item === "number");
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(initialState);
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  useEffect(() => {
    const fallback = initialState();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const candidate = JSON.parse(stored) as Partial<ProgressState>;
        setState({
          answers: isAnswerMap(candidate.answers) ? candidate.answers : fallback.answers,
          correctMap: isAnswerMap(candidate.correctMap)
            ? { ...starterCorrectMap, ...candidate.correctMap }
            : fallback.correctMap,
          solvedIds: isStringArray(candidate.solvedIds) ? candidate.solvedIds : fallback.solvedIds,
          bookmarks: isStringArray(candidate.bookmarks) ? candidate.bookmarks : [],
          dailyAnswered:
            typeof candidate.dailyAnswered === "number"
              ? candidate.dailyAnswered
              : fallback.dailyAnswered,
          dailyDate: typeof candidate.dailyDate === "string" ? candidate.dailyDate : "",
          batteryBonus:
            typeof candidate.batteryBonus === "number" ? candidate.batteryBonus : 0,
          distractions:
            typeof candidate.distractions === "number" ? candidate.distractions : 0,
          examDate: typeof candidate.examDate === "string" ? candidate.examDate : "",
          studentName: typeof candidate.studentName === "string" ? candidate.studentName : "",
          studentEmail: typeof candidate.studentEmail === "string" ? candidate.studentEmail : "",
          examType: typeof candidate.examType === "string" ? candidate.examType : "",
          welcomeComplete: candidate.welcomeComplete === true,
          hydrated: true,
        });
        return;
      }
    } catch (error) {
      void error;
    }
    setState((previous) => ({ ...previous, hydrated: true }));
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          answers: state.answers,
          correctMap: state.correctMap,
          solvedIds: state.solvedIds,
          bookmarks: state.bookmarks,
          dailyAnswered: state.dailyAnswered,
          dailyDate: state.dailyDate,
          batteryBonus: state.batteryBonus,
          distractions: state.distractions,
          examDate: state.examDate,
          studentName: state.studentName,
          studentEmail: state.studentEmail,
          examType: state.examType,
          welcomeComplete: state.welcomeComplete,
        }),
      );
    } catch (error) {
      void error;
    }
  }, [state]);

  const recordAnswer = useCallback(
    (skillId: string, questionId: string, selectedIndex: number, correctIndex?: number) => {
      const skill = allSkills.find((item) => item.id === skillId);
      const knownCorrect =
        correctIndex ??
        skill?.questions.find((question) => question.id === questionId)?.correctIndex;
      if (knownCorrect === undefined) return;
      const today = new Date().toDateString();
      setState((previous) => {
        if (previous.answers[questionId] !== undefined) return previous;
        const sameDay = previous.dailyDate === today;
        return {
          ...previous,
          answers: { ...previous.answers, [questionId]: selectedIndex },
          correctMap: { ...previous.correctMap, [questionId]: knownCorrect },
          solvedIds: previous.solvedIds.includes(questionId)
            ? previous.solvedIds
            : [...previous.solvedIds, questionId],
          dailyAnswered: sameDay ? previous.dailyAnswered + 1 : 1,
          dailyDate: today,
        };
      });
    },
    [],
  );

  const markSolved = useCallback((ids: string | string[]) => {
    const list = Array.isArray(ids) ? ids : [ids];
    setState((previous) => {
      const solved = new Set(previous.solvedIds);
      list.forEach((id) => solved.add(id));
      return { ...previous, solvedIds: [...solved] };
    });
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    setState((previous) => ({
      ...previous,
      bookmarks: previous.bookmarks.includes(questionId)
        ? previous.bookmarks.filter((id) => id !== questionId)
        : [...previous.bookmarks, questionId],
    }));
  }, []);

  const resetSkill = useCallback((skillId: string) => {
    const skill = allSkills.find((item) => item.id === skillId);
    if (!skill) return;
    const questionIds = new Set(skill.questions.map((question) => question.id));
    setState((previous) => {
      const answers = { ...previous.answers };
      questionIds.forEach((id) => delete answers[id]);
      return {
        ...previous,
        answers,
        solvedIds: previous.solvedIds.filter((id) => !questionIds.has(id)),
      };
    });
  }, []);

  const resetSolved = useCallback(() => {
    setState((previous) => ({
      ...previous,
      answers: {},
      correctMap: { ...starterCorrectMap },
      solvedIds: [],
      dailyAnswered: 0,
      dailyDate: new Date().toDateString(),
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState((previous) => ({
      ...previous,
      ...initialState(),
      hydrated: true,
    }));
  }, []);

  const addFocusCharge = useCallback((points: number) => {
    setState((previous) => ({ ...previous, batteryBonus: previous.batteryBonus + points }));
  }, []);

  const registerDistraction = useCallback(() => {
    setState((previous) => ({ ...previous, distractions: previous.distractions + 1 }));
  }, []);

  const setExamDate = useCallback((date: string) => {
    setState((previous) => ({ ...previous, examDate: date }));
  }, []);

  const openWelcome = useCallback(() => setWelcomeOpen(true), []);
  const closeWelcome = useCallback(() => setWelcomeOpen(false), []);

  const completeWelcome = useCallback((details: WelcomeDetails) => {
    setState((previous) => ({
      ...previous,
      studentName: details.name.trim(),
      studentEmail: details.email.trim(),
      examType: details.examType,
      examDate: details.examDate,
      welcomeComplete: true,
    }));
    setWelcomeOpen(false);
  }, []);

  const getSkillStats = useCallback(
    (skill: CurriculumSkill): SkillStats => {
      const correct = skill.questions.reduce(
        (count, question) =>
          count + (state.answers[question.id] === question.correctIndex ? 1 : 0),
        0,
      );
      const answered = skill.questions.filter(
        (question) => state.answers[question.id] !== undefined,
      ).length;
      return {
        answered,
        correct,
        mastery: Math.round((correct / skill.questions.length) * 100),
      };
    },
    [state.answers],
  );

  const value = useMemo<ProgressContextValue>(() => {
    const totalCorrect = allSkills.reduce(
      (count, skill) =>
        count +
        skill.questions.filter(
          (question) => state.answers[question.id] === question.correctIndex,
        ).length,
      0,
    );
    const totalAnswered = Object.keys(state.answers).length;
    const missedIds = Object.entries(state.answers)
      .filter(([id, selected]) => state.correctMap[id] !== undefined && selected !== state.correctMap[id])
      .map(([id]) => id);
    return {
      answers: state.answers,
      solvedIds: state.solvedIds,
      bookmarks: state.bookmarks,
      missedIds,
      distractions: state.distractions,
      examDate: state.examDate,
      studentName: state.studentName,
      studentEmail: state.studentEmail,
      examType: state.examType,
      welcomeComplete: state.welcomeComplete,
      hydrated: state.hydrated,
      welcomeOpen,
      openWelcome,
      closeWelcome,
      completeWelcome,
      readiness: Math.round((totalCorrect / totalQuestions) * 100),
      totalAnswered,
      totalCorrect,
      dailyAnswered: state.dailyAnswered,
      focusBattery: Math.max(
        5,
        Math.min(100, 100 - state.dailyAnswered * 4 + state.batteryBonus - state.distractions * 3),
      ),
      completedSkills: allSkills.filter(
        (skill) =>
          skill.questions.filter(
            (question) => state.answers[question.id] === question.correctIndex,
          ).length === skill.questions.length,
      ).length,
      recordAnswer,
      markSolved,
      toggleBookmark,
      resetSkill,
      resetSolved,
      resetAll,
      addFocusCharge,
      registerDistraction,
      setExamDate,
      getSkillStats,
    };
  }, [
    state.answers,
    state.correctMap,
    state.solvedIds,
    state.bookmarks,
    state.dailyAnswered,
    state.batteryBonus,
    state.distractions,
    state.examDate,
    state.studentName,
    state.studentEmail,
    state.examType,
    state.welcomeComplete,
    state.hydrated,
    welcomeOpen,
    openWelcome,
    closeWelcome,
    completeWelcome,
    recordAnswer,
    markSolved,
    toggleBookmark,
    resetSkill,
    resetSolved,
    resetAll,
    addFocusCharge,
    registerDistraction,
    setExamDate,
    getSkillStats,
  ]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return context;
}

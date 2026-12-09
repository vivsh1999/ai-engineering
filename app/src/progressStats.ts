import { CATALOG_GROUPS, LESSONS, TRACKS, lessonsForTrack, subjectById } from "./content";
import type { CatalogGroup, Track } from "./content/types";
import type { Progress } from "./store";
import { DRILL_TOTAL } from "./components/Review";

export type Fraction = { done: number; total: number; pct: number };

function fraction(done: number, total: number): Fraction {
  return { done, total, pct: total ? (done / total) * 100 : 0 };
}

export function lessonDoneIds(progress: Progress): Set<string> {
  return new Set(Object.entries(progress.lessons).filter(([, v]) => v.done).map(([k]) => k));
}

export function subjectLessonProgress(progress: Progress, trackId: Track): Fraction {
  const lessons = lessonsForTrack(trackId);
  const doneIds = lessonDoneIds(progress);
  return fraction(lessons.filter((l) => doneIds.has(l.id)).length, lessons.length);
}

export function subjectQuizProgress(progress: Progress, trackId: Track): Fraction {
  const lessons = lessonsForTrack(trackId);
  let right = 0;
  let total = 0;
  for (const l of lessons) {
    total += l.quiz.length;
    right += l.quiz.filter((q, i) => progress.lessons[l.id]?.quiz?.[i] === q.answer).length;
  }
  return fraction(right, total);
}

export function groupLessonProgress(progress: Progress, group: CatalogGroup): Fraction {
  let done = 0;
  let total = 0;
  for (const sid of group.subjectIds) {
    if (sid === "review") continue;
    const f = subjectLessonProgress(progress, sid as Track);
    done += f.done;
    total += f.total;
  }
  return fraction(done, total);
}

export function computeProgressStats(progress: Progress) {
  const doneIds = lessonDoneIds(progress);
  const lessonsDone = LESSONS.filter((l) => doneIds.has(l.id)).length;
  const lessonsTotal = LESSONS.length;

  let quizRight = 0;
  let quizTotal = 0;
  for (const l of LESSONS) {
    quizTotal += l.quiz.length;
    quizRight += l.quiz.filter((q, i) => progress.lessons[l.id]?.quiz?.[i] === q.answer).length;
  }

  const drillNailed = Object.values(progress.drill).filter((d) => d.rating === "nailed").length;
  const drillTotal = DRILL_TOTAL;

  const bySubject: Record<string, { lessons: Fraction; quiz: Fraction }> = {};
  for (const t of TRACKS) {
    if (t.id === "review") continue;
    bySubject[t.id] = {
      lessons: subjectLessonProgress(progress, t.id as Track),
      quiz: subjectQuizProgress(progress, t.id as Track),
    };
  }

  const byGroup = CATALOG_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    color: g.color,
    lessons: groupLessonProgress(progress, g),
    /** First incomplete subject in the stage, or first subject if all done / review-only. */
    continueTo: (() => {
      for (const sid of g.subjectIds) {
        if (sid === "review") return "review" as const;
        const f = subjectLessonProgress(progress, sid as Track);
        if (f.done < f.total) return `subject/${sid}` as const;
      }
      const first = g.subjectIds[0];
      if (!first) return "home" as const;
      return first === "review" ? ("review" as const) : (`subject/${first}` as const);
    })(),
  }));

  const nextLesson = LESSONS.find((l) => !doneIds.has(l.id)) ?? null;

  return {
    lessons: fraction(lessonsDone, lessonsTotal),
    quiz: fraction(quizRight, quizTotal),
    drill: fraction(drillNailed, drillTotal),
    bySubject,
    byGroup,
    nextLesson,
    doneIds,
  };
}

export type ProgressStats = ReturnType<typeof computeProgressStats>;

export function subjectHasLessons(trackId: string): boolean {
  const t = subjectById(trackId);
  if (!t || t.id === "review") return false;
  return lessonsForTrack(t.id as Track).length > 0;
}

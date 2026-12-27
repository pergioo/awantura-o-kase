import type { Answer } from "@prisma/client";

import { cn } from "@/lib/utils";

const Answers = ({
  answers,
  highlight,
  className,
}: {
  answers: Answer[];
  highlight: boolean;
  className?: string;
}) => (
  <ol className={cn("grid gap-2 sm:grid-cols-2", className)}>
    {answers.map((answer, index) => (
      <li
        key={answer.id}
        className={cn(
          "flex items-center gap-3 rounded-lg border bg-secondary px-4 py-3 text-left font-semibold",
          highlight &&
            (answer.isCorrect
              ? "border-green-400 bg-green-600 text-white"
              : "opacity-40")
        )}
      >
        <span className={cn("font-bold", !highlight && "text-primary")}>
          {String.fromCharCode(65 + index)}
        </span>
        {answer.value}
        {highlight && answer.isCorrect && (
          <span className="ml-auto" aria-label="poprawna">
            ✓
          </span>
        )}
      </li>
    ))}
  </ol>
);

export { Answers };

export type DatabaseAnswer = {
  id: number;
  value: string;
  isCorrect: boolean;
};

export type DatabaseQuestion = {
  id: number;
  title: string;
  isUsed: boolean;
  answers: DatabaseAnswer[];
};

export type DatabaseCategory = {
  id: number;
  title: string;
  questions: DatabaseQuestion[];
};

let lastQuestion: string = "";

export const setLastQuestion = (q: string) => {
  lastQuestion = q;
};

export const getLastQuestion = () => {
  return lastQuestion;
};

export const resetLastQuestion = () => {
  lastQuestion = "";
};
import React from "react";
import { RegistrationQuestion, UserResponseList } from "../../../types";

interface UserResponsesProps {
  questions: RegistrationQuestion[];
  responses: UserResponseList;
}

const UserResponses: React.FC<UserResponsesProps> = ({
  questions,
  responses,
}) => {
  if (!questions.length) return null;
  return (
    <div className="space-y-3 text-white">
      {questions.map((question, index) => {
        const label = question.label;
        const questionId = question.questionId;
        const answer = responses?.[questionId] || "No response";

        return (
          <div key={index} className="w-full max-w-full overflow-hidden">
            <p className="text-xs font-medium text-bt-blue-100 break-words whitespace-normal">
              {label}
            </p>
            <p className="text-white break-words whitespace-normal">{answer}</p>
          </div>
        );
      })}
    </div>
  );
};

export default UserResponses;

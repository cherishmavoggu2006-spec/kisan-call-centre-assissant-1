
import React, { useState } from 'react';
import { AppLanguage } from '../types';
import { COLORS } from '../constants';
import { getTranslation } from '../translations';

interface FeedbackWidgetProps {
  query: string;
  language: AppLanguage;
}

const FeedbackWidget: React.FC<FeedbackWidgetProps> = ({ query, language }) => {
  const [submitted, setSubmitted] = useState(false);
  const t = (key: string) => getTranslation(language, key);

  const handleFeedback = (vote: 'up' | 'down') => {
    // In a real app, send to feedback.json / server
    console.log('Feedback stored:', { query, vote, timestamp: new Date().toISOString() });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
        <p className="text-green-800 font-medium">
          {t('feedback_thanks')}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 bg-white rounded-xl shadow p-6 border border-gray-100">
      <p className="font-semibold mb-4" style={{ color: COLORS.text }}>
        {t('feedback_question')}
      </p>
      <div className="flex gap-4">
        <button 
          onClick={() => handleFeedback('up')}
          className="flex items-center gap-2 px-6 py-2 rounded-full border border-gray-200 hover:bg-green-50 hover:border-green-300 transition-all font-bold text-gray-600"
        >
          👍 {t('feedback_yes')}
        </button>
        <button 
          onClick={() => handleFeedback('down')}
          className="flex items-center gap-2 px-6 py-2 rounded-full border border-gray-200 hover:bg-red-50 hover:border-red-300 transition-all font-bold text-gray-600"
        >
          👎 {t('feedback_no')}
        </button>
      </div>
    </div>
  );
};

export default FeedbackWidget;

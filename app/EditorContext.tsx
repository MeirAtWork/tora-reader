"use client";

import { createContext, useContext, useState, ReactNode } from 'react';

interface EditorContextType {
  text: string;
  setText: (text: string) => void;
  loadFile: (path: string) => Promise<void>;
  markingTechnique: 'off' | 'speech-recognition' | 'touch-line';
  setMarkingTechnique: (technique: 'off' | 'speech-recognition' | 'touch-line') => void;
}

const EditorContext = createContext<EditorContextType | undefined>(undefined);

export function EditorProvider({ children }: { children: ReactNode }) {
  const [markingTechnique, setMarkingTechnique] = useState<'off' | 'speech-recognition' | 'touch-line'>('touch-line');
  const [text, setText] = useState(`ברוכים הבאים לעורך הטקסט המינימליסטי.

עורך זה נועד לספק חווית כתיבה וקריאה ללא הסחות דעת. התמקד במילים שלך ללא עומס מיותר, ותהנה מממשק יוקרתי ואלגנטי.

השתמש בפקדים למעלה כדי להתאים את גודל הגופן לתצוגה נוחה, המבטיחה קריאות מיטבית. העיצוב נותן עדיפות לתוכן ולמיקוד המשתמש עם אסתטיקה עדינה ולא פולשנית.

החלף ל"מצב קריאה" כדי להיכנס לסביבה סוחפת לקריאה בלבד. במצב זה, פקדי העורך נעלמים באלגנטיות, הטקסט מתרחב מעט לחלונית קריאה רחבה יותר, והסמן מוסתר כדי למזער הסחות דעת. כאן מתעורר לחיים ה"וואו פקטור" האמיתי של פרודוקטיביות חלקה וללא הסחות דעת.

במצב קריאה, כפתור 'X' עדין יופיע ליד החלק התחתון-שמאלי של תוכן הטקסט. הוא מעוצב כך שיהיה לא פולשני עד שמרחפים מעליו, שם הוא מקבל גבול קלוש, המזמין אינטראקציה. לחץ עליו כדי לחזור בחן לעריכה.

הטיפוגרפיה נבחרה בקפידה: גופן סריף אלגנטי (Lora) לתוכן הראשי מבטיח קצב קריאה מהנה, בעוד שגופן סן-סריף נקי (Outfit) לאלמנטים של ממשק המשתמש מספק בהירות ופונקציונליות. שטח לבן נדיב ופריסות זורמות מבטיחים שהחוויה תהיה רספונסיבית וניתנת להתאמה בכל המכשירים.

כתיבה מהנה, ושהפרודוקטיביות שלך תפרח בסביבה שלווה זו!`);

  const loadFile = async (path: string) => {
    try {
      const res = await fetch(`/${path}`);
      if (!res.ok) throw new Error('Failed to fetch file');
      const content = await res.text();
      setText(content);
    } catch (err) {
      console.error("Failed to load file content", err);
    }
  };

  return (
    <EditorContext.Provider value={{ text, setText, loadFile, markingTechnique, setMarkingTechnique }}>
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (context === undefined) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
}

"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export default function Home() {
  const [fontSize, setFontSize] = useState(18);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [text, setText] = useState(`Welcome to the Minimalist Text Editor.

This editor is designed to provide a distraction-free writing and reading experience. Focus on your words without unnecessary clutter, and enjoy a premium, elegant interface.

Use the controls above to adjust the font size for a comfortable view, ensuring optimal readability. The design prioritizes content and user focus with a subtle and unobtrusive aesthetic.

Toggle "Reading Mode" to enter an immersive, read-only environment, optimized for consumption. In this mode, the editor controls elegantly disappear, the text expands slightly for a wider reading pane, and the caret is hidden to minimize distractions. This is where the true "wow factor" of seamless, distraction-free productivity comes to life.

When in Reading Mode, a subtle 'X' button will appear near the bottom-left of the text content. It’s styled to be unobtrusive until hovered, where it gains a faint border, inviting interaction. Click it to gracefully return to editing.

The typography has been carefully selected: an elegant serif font (Lora) for the main content ensures a pleasurable reading rhythm, while a clean sans-serif font (Outfit) for UI elements provides clarity and functionality. Generous whitespace and fluid layouts ensure the experience is responsive and adaptable across all devices.

Happy writing, and may your productivity flourish in this serene environment!`);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const exitBtnRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLElement>(null);

  const FONT_SIZE_STEP = 2;
  const MIN_FONT_SIZE = 12;
  const MAX_FONT_SIZE = 36;
  const EXIT_BUTTON_OFFSET_LINES = 5;

  const updateFontSize = (newSize: number) => {
    if (newSize >= MIN_FONT_SIZE && newSize <= MAX_FONT_SIZE) {
      setFontSize(newSize);
    }
  };

  // Handle Reading Mode class on body
  useEffect(() => {
    if (isReadingMode) {
      document.body.classList.add("reading-mode");
    } else {
      document.body.classList.remove("reading-mode");
    }
  }, [isReadingMode]);

  const positionExitButton = useCallback(() => {
    const editor = editorRef.current;
    const exitReadingModeBtn = exitBtnRef.current;
    const editorContainer = containerRef.current;

    if (!editor || !exitReadingModeBtn || !editorContainer) return;

    if (!isReadingMode) {
      exitReadingModeBtn.style.opacity = "0";
      exitReadingModeBtn.style.visibility = "hidden";
      return;
    }

    // Ensure editor has content
    if (!editor.value) {
      exitReadingModeBtn.style.opacity = "0";
      exitReadingModeBtn.style.visibility = "hidden";
      return;
    }

    const computedStyle = window.getComputedStyle(editor);
    const lineHeight =
      parseFloat(computedStyle.lineHeight) ||
      parseFloat(computedStyle.fontSize) * 1.5;
    const paddingLeft = parseFloat(computedStyle.paddingLeft);
    const paddingBottom = parseFloat(computedStyle.paddingBottom);
    // const paddingTop = parseFloat(computedStyle.paddingTop); // Unused in original logic
    const buttonHeight = exitReadingModeBtn.offsetHeight;

    const editorRect = editor.getBoundingClientRect();
    const containerRect = editorContainer.getBoundingClientRect();

    // Calculate the `left` position relative to the editor-container
    const leftPosition = editorRect.left - containerRect.left + paddingLeft;

    // Position the button at the end of the content, scrolling with it.
    // relative to the visible top of the editor (viewport)
    const contentEndRelativeToViewport = editor.scrollHeight - editor.scrollTop;

    // Target top position
    let targetTop =
      contentEndRelativeToViewport +
      EXIT_BUTTON_OFFSET_LINES * lineHeight -
      buttonHeight -
      paddingBottom;

    // Adjust targetTop to be relative to the editorContainer
    targetTop += editor.offsetTop;

    // Only clamp to the top, not the bottom (so it can scroll off-screen)
    const minTopAllowed = editor.offsetTop;
    targetTop = Math.max(targetTop, minTopAllowed);

    exitReadingModeBtn.style.top = `${targetTop}px`;
    exitReadingModeBtn.style.left = `${leftPosition}px`;
    
    exitReadingModeBtn.style.opacity = "0.2";
    exitReadingModeBtn.style.visibility = "visible";
  }, [isReadingMode]);

  // Effect to trigger position update
  useEffect(() => {
    if (isReadingMode) {
      positionExitButton();
      // Update position after CSS transition (0.3s)
      const timeoutId = setTimeout(positionExitButton, 350);

      // Add resize and scroll listeners
      window.addEventListener("resize", positionExitButton);
      const editor = editorRef.current;
      editor?.addEventListener("scroll", positionExitButton);

      return () => {
        clearTimeout(timeoutId);
        window.removeEventListener("resize", positionExitButton);
        editor?.removeEventListener("scroll", positionExitButton);
      };
    } else {
        // Reset inline styles when exiting reading mode so it hides
        const btn = exitBtnRef.current;
        if (btn) {
            btn.style.opacity = '0';
            btn.style.visibility = 'hidden';
        }
    }
  }, [isReadingMode, positionExitButton, fontSize]);

  // Also update position when text changes
  useEffect(() => {
      if (isReadingMode) positionExitButton();
  }, [text, isReadingMode, positionExitButton]);


  return (
    <>
      <header className="control-bar flex items-center justify-center p-4 bg-bg-secondary border-b border-gray-200 transition-all duration-300 ease-out h-16">
        <div className="flex space-x-4 font-display text-text-main">
          <button
            onClick={() => updateFontSize(fontSize - FONT_SIZE_STEP)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-accent-blue text-white text-lg font-medium shadow-md hover:bg-accent-blue-hover focus:outline-none focus:ring-2 focus:ring-accent-blue focus:ring-opacity-75 transition-all duration-200"
            aria-label="Decrease font size"
          >
            A-
          </button>
          <button
            onClick={() => updateFontSize(fontSize + FONT_SIZE_STEP)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-accent-blue text-white text-lg font-medium shadow-md hover:bg-accent-blue-hover focus:outline-none focus:ring-2 focus:ring-accent-blue focus:ring-opacity-75 transition-all duration-200"
            aria-label="Increase font size"
          >
            A+
          </button>
          <button
            onClick={() => setIsReadingMode(!isReadingMode)}
            className="px-5 py-2 rounded-full bg-bg-primary border border-gray-300 text-sm font-medium hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-75 transition-all duration-200"
            aria-label="Toggle Reading Mode"
          >
            {isReadingMode ? "Exit Reading Mode" : "Reading Mode"}
          </button>
        </div>
      </header>

      <main
        ref={containerRef}
        className="editor-container flex-grow relative overflow-hidden flex justify-center py-8 md:py-12 lg:py-16"
      >
        <textarea
          id="editor"
          ref={editorRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          readOnly={isReadingMode}
          style={{ fontSize: `${fontSize}px` }}
          className="w-full max-w-[800px] h-full bg-transparent border-none outline-none p-8 md:p-12 lg:p-16 overflow-y-scroll"
          spellCheck="false"
          aria-label="Text editor"
        ></textarea>
        <button
          id="exitReadingModeBtn"
          ref={exitBtnRef}
          onClick={() => setIsReadingMode(false)}
          className="absolute w-10 h-10 flex items-center justify-center text-text-main text-xl rounded-full bg-transparent border border-gray-300 opacity-0 invisible transition-all duration-300 ease-out hover:opacity-100 hover:bg-gray-100 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-75"
          aria-label="Exit Reading Mode"
        >
          &times;
        </button>
      </main>
    </>
  );
}

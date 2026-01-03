"use client";

import { useState, useEffect, useRef, useCallback, ReactNode } from "react";
import Link from "next/link";
import { useEditor } from "./EditorContext";

// Extend Window interface for SpeechRecognition
interface IWindow extends Window {
  webkitSpeechRecognition: any;
  SpeechRecognition: any;
}

interface TextReaderProps {
  sidebar: ReactNode;
}

export default function TextReader({ sidebar }: TextReaderProps) {
  const { text, setText, markingTechnique } = useEditor();
  const [fontSize, setFontSize] = useState(18);
  const [isReadingMode, setIsReadingMode] = useState(false);
  
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);
  const [isListening, setIsListening] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showReadingMenu, setShowReadingMenu] = useState(false);

  const recognitionRef = useRef<any>(null);
  const shouldListenRef = useRef(false);

  const editorRef = useRef<HTMLTextAreaElement | HTMLDivElement>(null);
  const exitBtnRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const sidebarHistoryPushed = useRef(false);
  const readingModeHistoryPushed = useRef(false);

  const handleSidebarOpen = () => {
    setIsSidebarOpen(true);
    if (window.innerWidth < 768) {
      window.history.pushState({ sidebar: true }, '');
      sidebarHistoryPushed.current = true;
    }
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
    if (sidebarHistoryPushed.current) {
      window.history.back();
      sidebarHistoryPushed.current = false;
    }
  };

  const handleExitReadingMode = () => {
      setIsReadingMode(false);
      setErrorMessage(null);
      setShowReadingMenu(false);
      shouldListenRef.current = false;
      if (recognitionRef.current) {
          recognitionRef.current.stop();
          setIsListening(false);
      }
      if (document.fullscreenElement) {
          document.exitFullscreen().catch(err => console.log(err));
      }
  };

  useEffect(() => {
    const handlePopState = () => {
      if (isReadingMode && window.innerWidth < 768) {
         handleExitReadingMode();
         readingModeHistoryPushed.current = false;
         return;
      }

      if (isSidebarOpen && window.innerWidth < 768) {
        setIsSidebarOpen(false);
        sidebarHistoryPushed.current = false;
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isSidebarOpen, isReadingMode]);

  const FONT_SIZE_STEP = 2;
  const MIN_FONT_SIZE = 12;
  const MAX_FONT_SIZE = 36;
  const EXIT_BUTTON_OFFSET_LINES = 2;

  const updateFontSize = (newSize: number) => {
    if (newSize >= MIN_FONT_SIZE && newSize <= MAX_FONT_SIZE) {
      setFontSize(newSize);
    }
  };

  // Initialize Speech Recognition
  useEffect(() => {
    if (markingTechnique !== 'speech-recognition') {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            recognitionRef.current = null;
        }
        setIsListening(false);
        return;
    }

    if (typeof window !== "undefined") {
      const { webkitSpeechRecognition, SpeechRecognition } = window as unknown as IWindow;
      const SpeechRecognitionConstructor = SpeechRecognition || webkitSpeechRecognition;

      if (SpeechRecognitionConstructor) {
        const recognition = new SpeechRecognitionConstructor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "he-IL";

        recognition.onstart = () => {
          console.log("Speech recognition started");
          setIsListening(true);
        };

        recognition.onend = () => {
          console.log("Speech recognition ended");
          if (shouldListenRef.current && markingTechnique === 'speech-recognition') {
            console.log("Restarting speech recognition...");
            try {
              recognition.start();
            } catch (e) {
              console.error("Failed to restart recognition", e);
              setIsListening(false);
            }
          } else {
            setIsListening(false);
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          if (event.error === 'network') {
             setErrorMessage("Network error: Speech recognition requires an active internet connection.");
          } else if (event.error === 'not-allowed') {
             setErrorMessage("Microphone access denied. Please allow microphone permissions.");
          } else if (event.error === 'no-speech') {
             // Ignore no-speech errors as they just mean silence
             return;
          } else {
             setErrorMessage(`Speech recognition error: ${event.error}`);
          }
          setIsListening(false);
        };

        recognition.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0].transcript)
            .join(" ");
          
          console.log("Transcript heard:", transcript);

          // Simple matching logic
          // Split text into words (tokens)
          // We need to match the transcript words against the text words
          // This is a simplified approach assuming linear reading
          
          const textWords = text.split(/(\s+)/).filter(w => w.trim().length > 0);
          const spokenWords = transcript.split(/\s+/).filter(w => w.trim().length > 0);
          
          // Find the last spoken word index in the text
          // This is a very naive matching. A better one would use diff-match-patch or similar.
          // For now, let's just advance the index based on word count match
          // or try to find the last few spoken words in the text.
          
          // Let's try to match the last spoken word with the next expected word
          if (spokenWords.length > 0) {
             // This logic is tricky without a robust alignment library.
             // Let's assume the user reads correctly.
             // We can just highlight based on the number of words spoken?
             // No, that drifts easily.
             
             // Let's try to find the spoken sequence in the text.
             // We look for the last 3 spoken words in the text, starting from current position.
             
             const lastSpoken = spokenWords.slice(-3); // Last 3 words
             
             // Find these words in textWords
             // We need to map textWords back to the original tokens index to highlight correctly
             
             // Let's simplify: Just highlight the word that matches the last spoken word
             // searching forward from current index.
             
             const lastWord = spokenWords[spokenWords.length - 1].toLowerCase().replace(/[.,!?]/g, "").replace(/[\u0591-\u05C7]/g, ""); // Remove punctuation and Hebrew diacritics Nikud and Teamim
             console.log("Last spoken word to match:", lastWord);
             
             // Search in textWords
             // We need to keep track of where we are.
             // Let's use a ref for the search index to avoid re-renders on every word check if possible,
             // but we need to update state to highlight.
             
             // Actually, let's just use the spoken word count as a rough estimate if matching fails?
             // No, let's search.
             
             let foundIndex = -1;
             // We need to access the current 'currentWordIndex' here. 
             // Since this is a callback, we might need a ref or dependency.
             // But 'onresult' is re-bound if we add it to dependency.
             
             // Let's just use a simple heuristic:
             // If the last spoken word matches the word at currentWordIndex + 1 (or +2, +3), advance.
             
             // To do this properly inside useEffect, we need access to the latest state.
             // We can use a functional state update or a ref.
             
             setCurrentWordIndex((prevIndex) => {
                 const tokens = text.split(/(\s+)/);
                 // Filter only actual words to match against, but keep their original indices
                 const wordIndices: number[] = [];
                 tokens.forEach((t, i) => {
                     if (t.trim().length > 0) wordIndices.push(i);
                 });
                 
                 // Start searching from the next word after prevIndex
                 // prevIndex is the index in 'tokens'
                 
                 let searchStartIndex = 0;
                 if (prevIndex !== -1) {
                     // Find where prevIndex is in wordIndices
                     const currentWordPos = wordIndices.indexOf(prevIndex);
                     if (currentWordPos !== -1) searchStartIndex = currentWordPos + 1;
                 }
                 
                 // Look ahead up to 10 words
                 for (let i = 0; i < 10; i++) {
                     if (searchStartIndex + i >= wordIndices.length) break;
                     const idx = wordIndices[searchStartIndex + i];
                     const targetWord = tokens[idx].toLowerCase().replace(/[.,!?]/g, "").replace(/[\u0591-\u05C7]/g, ""); // Remove punctuation and Hebrew diacritics Nikud and Teamim
                     
                     if (targetWord === lastWord) {
                         console.log("Match found! Updating index to:", idx);
                         return idx;
                     }
                 }
                 
                 return prevIndex;
             });
          }
        };

        recognitionRef.current = recognition;
      } else {
        console.warn("Speech Recognition API not supported in this browser.");
      }
    }
    
    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };
  }, [text, markingTechnique]);

  const toggleReadingMode = () => {
    if (isReadingMode) {
        handleExitReadingMode();
        if (readingModeHistoryPushed.current) {
            window.history.back();
            readingModeHistoryPushed.current = false;
        }
    } else {
        setIsReadingMode(true);
        setErrorMessage(null);
        setShowReadingMenu(false);
        
        setCurrentWordIndex(-1);
        setCurrentLineIndex(-1);
        shouldListenRef.current = true;
        // Start listening when entering reading mode (user gesture)
        if (recognitionRef.current && markingTechnique === 'speech-recognition') {
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.log("Error starting recognition:", e);
            }
        }

        if (window.innerWidth < 768) {
             window.history.pushState({ readingMode: true }, '');
             readingModeHistoryPushed.current = true;
        }
    }
  };

  const enterFullScreenReadingMode = () => {
    if (!isReadingMode) {
        toggleReadingMode();
    }
    setShowReadingMenu(false);
    
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else if ((elem as any).webkitRequestFullscreen) { /* Safari */
      (elem as any).webkitRequestFullscreen();
    } else if ((elem as any).msRequestFullscreen) { /* IE11 */
      (elem as any).msRequestFullscreen();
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
    // Check value for textarea or textContent for div
    const hasContent = editor instanceof HTMLTextAreaElement ? editor.value : editor.textContent;
    
    if (!hasContent) {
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

    // Ensure it doesn't go beyond the bottom of the container (if container has fixed height)
    // But here container grows.
    // However, if the font is very large or different, scrollHeight might be calculated differently.
    
    // Force visibility for debugging if needed, but logic seems sound.
    // The issue might be that with the new font, scrollHeight is different or loading later.
    
    exitReadingModeBtn.style.top = `${targetTop}px`;
    exitReadingModeBtn.style.left = `${leftPosition}px`;
    
    exitReadingModeBtn.style.opacity = "0.2";
    exitReadingModeBtn.style.visibility = "visible";
  }, [isReadingMode, fontSize]); // Added fontSize dependency to recalculate when font changes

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

  const renderHighlightedText = () => {
    const tokens = text.split(/(\s+)/);
    const tokenObjects = tokens.map((t, i) => ({ text: t, index: i }));
    
    const lines: { text: string; index: number }[][] = [];
    let currentLine: { text: string; index: number }[] = [];
    
    tokenObjects.forEach((t) => {
        currentLine.push(t);
        if (t.text.includes('\n')) {
            lines.push(currentLine);
            currentLine = [];
        }
    });
    if (currentLine.length > 0) lines.push(currentLine);

    return (
        <div className="flex flex-col w-full">
            {lines.map((line, lineIdx) => {
                const isLineMarked = markingTechnique === 'touch-line' && currentLineIndex === lineIdx;
                
                const handleLineClick = () => {
                    if (markingTechnique === 'touch-line') {
                        setCurrentLineIndex(lineIdx === currentLineIndex ? -1 : lineIdx);
                    }
                };

                const meaningfulTokens = line.filter(t => t.text.trim().length > 0);
                if (meaningfulTokens.length === 0) {
                     return (
                        <div key={lineIdx} className={`whitespace-pre-wrap min-h-[1em] ${isLineMarked ? "bg-yellow-200 rounded" : ""}`} onClick={handleLineClick}>
                            {line.map(t => <span key={t.index}>{t.text}</span>)}
                        </div>
                     );
                }

                const firstToken = meaningfulTokens[0];
                // Check for single char (length 1) or char+dot (length 2) or slightly longer (e.g. "10.", "(א)")
                // Increased length limit to 4 to catch more numbering styles
                const isPrefix = firstToken.text.trim().length <= 4;

                if (isPrefix && meaningfulTokens.length > 1) {
                    const firstTokenIdx = line.indexOf(firstToken);
                    let splitIndex = firstTokenIdx + 1;
                    // Include following whitespace in prefix to separate it
                    if (splitIndex < line.length && /^\s+$/.test(line[splitIndex].text)) {
                        splitIndex++;
                    }

                    const prefixPart = line.slice(0, splitIndex);
                    const contentPart = line.slice(splitIndex);

                    return (
                        <div key={lineIdx} className={`grid grid-cols-[3.5em_1fr] w-full ${isLineMarked ? "bg-yellow-200 rounded" : ""}`} onClick={handleLineClick}>
                            <div className="whitespace-pre-wrap pl-2">
                                {prefixPart.map(t => (
                                    <span key={t.index} className={markingTechnique === 'speech-recognition' && t.index === currentWordIndex ? "bg-yellow-200 transition-colors duration-200" : ""}>{t.text}</span>
                                ))}
                            </div>
                            <div className="text-justify whitespace-pre-wrap">
                                {contentPart.map(t => (
                                    <span key={t.index} className={markingTechnique === 'speech-recognition' && t.index === currentWordIndex ? "bg-yellow-200 transition-colors duration-200" : ""}>{t.text}</span>
                                ))}
                            </div>
                        </div>
                    );
                }

                return (
                    <div key={lineIdx} className={`text-justify whitespace-pre-wrap ${isLineMarked ? "bg-yellow-200 rounded" : ""}`} onClick={handleLineClick}>
                        {line.map(t => (
                            <span key={t.index} className={markingTechnique === 'speech-recognition' && t.index === currentWordIndex ? "bg-yellow-200 transition-colors duration-200" : ""}>{t.text}</span>
                        ))}
                    </div>
                );
            })}
        </div>
    );
  };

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
          
          <div className={`relative flex items-center bg-bg-primary border border-gray-300 shadow-sm hover:shadow-md transition-all duration-200 ${showReadingMenu ? 'rounded-t-3xl rounded-b-none' : 'rounded-full'}`}>
            <button
                onClick={() => setShowReadingMenu(!showReadingMenu)}
                className={`px-2 py-2 text-sm font-medium hover:bg-gray-100 focus:outline-none border-l border-gray-300 ${showReadingMenu ? 'rounded-tr-3xl rounded-br-none' : 'rounded-r-full'}`}
                aria-label="Reading Mode Options"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            <button
                onClick={toggleReadingMode}
                className={`px-4 py-2 text-sm font-medium hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-75 ${showReadingMenu ? 'rounded-tl-3xl rounded-bl-none' : 'rounded-l-full'}`}
                aria-label="Toggle Reading Mode"
            >
                {isReadingMode ? "Exit Reading Mode" : "Reading Mode"}
            </button>
            {showReadingMenu && (
                <div className="absolute top-full -left-[1px] -right-[1px] bg-bg-primary border-x border-b border-gray-300 rounded-b-3xl z-50 flex flex-col overflow-hidden">
                    <button 
                        onClick={enterFullScreenReadingMode} 
                        className="px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 w-full flex items-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                        Full Screen Reading
                    </button>
                </div>
            )}
          </div>
        </div>
      </header>

      {errorMessage && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded shadow-lg flex items-center gap-2">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="text-red-700 font-bold">&times;</button>
        </div>
      )}

      <div className="flex flex-grow overflow-hidden relative">
        {/* Sidebar */}
        <aside 
            className={`bg-gray-50 border-l border-gray-200 transition-all duration-300 ease-in-out flex flex-col z-20 overflow-hidden fixed right-0 top-16 bottom-0 md:relative md:top-auto md:bottom-auto md:right-auto ${
                isSidebarOpen ? 'w-64' : 'w-0'
            } ${isReadingMode ? 'hidden' : ''}`}
        >
            <div className="p-4 border-b border-gray-200 flex justify-between items-center min-w-[16rem]">
                <h2 className="font-display font-semibold text-gray-700">Library</h2>
                <button onClick={handleSidebarClose} className="text-gray-500 hover:text-gray-700">
                    &times;
                </button>
            </div>
            
            {/* Render the passed sidebar content here */}
            <div className="min-w-[16rem] flex-grow overflow-y-auto">
                {sidebar}
            </div>

            <div className="p-4 border-t border-gray-200 min-w-[16rem]">
                <Link href="/settings" className="flex items-center text-gray-600 hover:text-gray-900">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Settings
                </Link>
            </div>

        </aside>

        {/* Toggle Sidebar Button (Visible when sidebar is closed) */}
        {!isSidebarOpen && !isReadingMode && (
            <button 
                onClick={handleSidebarOpen}
                className="absolute top-4 right-4 z-10 p-2 bg-white border border-gray-200 rounded-md shadow-sm hover:bg-gray-50 text-gray-600"
            >
                &#9776;
            </button>
        )}

      <main
        ref={containerRef}
        className="editor-container flex-grow relative overflow-hidden flex justify-center py-8 md:py-12 lg:py-16 transition-all duration-300"
      >
        {isReadingMode ? (
            <div
                id="reading-view"
                ref={editorRef as React.RefObject<HTMLDivElement>}
                style={{ fontSize: `${fontSize}px` }}
                className="editor-content w-full max-w-[800px] h-full bg-transparent border-none outline-none p-8 md:p-12 lg:p-16 overflow-y-scroll"
                aria-label="Reading view"
            >
                {renderHighlightedText()}
            </div>
        ) : (
            <textarea
            id="editor"
            ref={editorRef as React.RefObject<HTMLTextAreaElement>}
            value={text}
            onChange={(e) => setText(e.target.value)}
            readOnly={isReadingMode}
            style={{ fontSize: `${fontSize}px` }}
            className="editor-content w-full max-w-[800px] h-full bg-transparent border-none outline-none p-8 md:p-12 lg:p-16 overflow-y-scroll"
            spellCheck="false"
            aria-label="Text editor"
            ></textarea>
        )}
        <button
          id="exitReadingModeBtn"
          ref={exitBtnRef}
          onClick={toggleReadingMode}
          className="absolute w-10 h-10 flex items-center justify-center text-text-main text-xl rounded-full bg-transparent border border-gray-300 opacity-0 invisible transition-all duration-300 ease-out hover:opacity-100 hover:bg-gray-100 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-75"
          aria-label="Exit Reading Mode"
        >
          &times;
        </button>
      </main>
      </div>
    </>
  );
}

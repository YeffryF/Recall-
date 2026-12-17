import { rememberDeck } from "@/api/demo";
import { canRecord, demo, request } from "@/api/request";
import {
  MDXEditor,
  headingsPlugin,
  quotePlugin,
  listsPlugin,
  thematicBreakPlugin,
  markdownShortcutPlugin,
  diffSourcePlugin,

  // Toolbar
  toolbarPlugin,
  UndoRedo,
  BoldItalicUnderlineToggles,
  BlockTypeSelect,
  CodeToggle,
  ListsToggle,
  CreateLink,
  // InsertTable,
  // InsertThematicBreak,
  // InsertCodeBlock,
  // DiffSourceToggleWrapper,

  // Code blocks
  codeBlockPlugin,
  codeMirrorPlugin,
} from "@mdxeditor/editor";

import "@mdxeditor/editor/style.css";
import DeleteButton from "../../components/DeleteButton/DeleteButton";
import Button from "../../components/Button/Button";
import "./NoteEditor.css";
import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router";
import { useReactMediaRecorder } from "react-media-recorder";
import { LuMic } from "react-icons/lu";
import { LuMicOff } from "react-icons/lu";
import { FlashcardArray } from "react-quizlet-flashcard";
import AIToolsAction from "../../components/AIToolsAction/AIToolsAction";
import FlashcardModal from "@/components/FlashcardModal/FlashcardModal";
import SpinnerEmpty from "@/components/Spinner/SpinnerEmpty";
import FolderPicker from "../../components/FolderPicker/FolderPicker";

function NoteEditor() {
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isLoadingNote, setIsLoadingNote] = useState(true);
  const [flashcards, setFlashcards] = useState(null);
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const [folderId, setFolderId] = useState(null);
  const editorRef = useRef(null);
  const { id } = useParams();
  const navigate = useNavigate();
  const { status, startRecording, stopRecording, mediaBlobUrl } =
    useReactMediaRecorder({
      audio: true,
      onStop: async (blobUrl, blob) => {
        try {
          await handleTranscription(blob);
        } catch {
          window.alert("Transcription failed. Check the Groq key and quota.");
        }
      },
    });

  useEffect(() => {
    const fetchNote = async () => {
      setIsLoadingNote(true);

      try {
        const response = await request(`/api/notes/${id}`, {
          credentials: "include",
        });

        const data = await response.json();

        const noteContent = data?.content || "";

        setContent(noteContent);
        setTitle(data.title);
        setFolderId(data.FolderId || null);

        editorRef.current?.setMarkdown(noteContent);
      } catch (error) {
        console.error("Failed to fetch note:", error);
      } finally {
        setIsLoadingNote(false);
      }
    };

    fetchNote();
  }, [id]);

  async function handleSave() {
    await saveContent(editorRef.current?.getMarkdown() || "");
  }

  async function saveContent(currentContent) {
    const response = await request(`/api/notes/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        content: currentContent,
        title: title,
      }),
    });

    const data = await response.json();
    setContent(data.content);
    setTitle(data.title);
  }

  async function handleDelete() {
    await request(`/api/notes/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    navigate("/notes");
  }

  async function handleAssignFolder(folderId) {
    try {
      const response = await request(
        `/api/notes/${id}/folder`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ folderId }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to assign folder");
      }

      setFolderId(folderId);
    } catch (error) {
      console.error("Failed to assign folder:", error);
    }
  }

  async function handleAiFormat() {
    if (demo && !editorRef.current?.getMarkdown().trim()) {
      window.alert("Write a note first. Try one term: definition per line.");
      return;
    }
    const currentContent = editorRef.current?.getMarkdown() || "";
    setContent(currentContent);
    setIsAiLoading(true);

    try {

      const response = await request("/api/ai/format", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          markdownText: currentContent,
        }),
      });

      const data = await response.json();

      if (!data?.formattedContent) throw new Error("Empty response");
      setContent(data.formattedContent);
    } catch {
      window.alert("Formatting failed. Check the Gemini key and quota.");
    } finally {
      setIsAiLoading(false);
    }
  }
  const handleMicClick = () => {
    // if we click the button and we are recording - Stop recording
    if (status === "recording") {
      stopRecording();
    } else {
      startRecording();
    }
  };
  const handleGenFlashcards = async () => {
    if (demo && !editorRef.current?.getMarkdown().trim()) {
      window.alert("Write a note first. Try one term: definition per line.");
      return;
    }
    const currentContent = editorRef.current?.getMarkdown() || "";
    setContent(currentContent);
    setIsAiLoading(true);

    try {

      const response = await request("/api/ai/flashcards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          markdownText: currentContent,
        }),
      });

      const data = await response.json();

      const flashcards = JSON.parse(data.formattedContent.trim().replace(/^```(?:json)?\s*|\s*```$/gi, ""));
      if (!Array.isArray(flashcards) || !flashcards.length ||
          !flashcards.every(card => typeof card?.question === "string" && typeof card?.answer === "string")) {
        throw new Error("Invalid deck");
      }
      if (demo) {
        await saveContent(currentContent);
        rememberDeck(flashcards);
      }

      setFlashcards(flashcards);
      setFlashcardsOpen(true);

      navigate("/note/flashcards", {
        state: { flashcards },
      });
    } catch {
      window.alert("Could not create cards. Check your notes, Gemini key and quota.");
    } finally {
      setIsAiLoading(false);
    }
  };
  const handleTranscription = async (blob) => {
    const formData = new FormData();
    formData.append("audio", blob, "recording.webm");

    const response = await request("/api/ai/transcribe", {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const transcription = await response.json();
    const currentMarkdown = editorRef.current?.getMarkdown() || "";
    const combinedMarkdown = `${currentMarkdown}\n\n${transcription}`;

    editorRef.current?.setMarkdown(combinedMarkdown);
    setContent(combinedMarkdown);
  };

  return (
    <section className="note-editor">
      {isLoadingNote ? (
        <SpinnerEmpty
          title="Loading note"
          description="Getting your note ready..."
        />
      ) : isAiLoading ? (
        <SpinnerEmpty />
      ) : (
        <>
          <MDXEditor
            placeholder="Start typing..."
            markdown={content}
            ref={editorRef}
            contentEditableClassName="prose max-w-none"
            onChange={(value) => setContent(value)}
            plugins={[
              headingsPlugin(),
              quotePlugin(),
              listsPlugin(),
              thematicBreakPlugin(),
              markdownShortcutPlugin(),
              diffSourcePlugin({ viewMode: "rich-text" }),
              codeBlockPlugin({ defaultCodeBlockLanguage: "js" }),
              codeMirrorPlugin({
                codeBlockLanguages: {
                  js: "JavaScript",
                  css: "CSS",
                  jsx: "React",
                },
              }),
              toolbarPlugin({
                toolbarClassName: "custom-toolbar-wrapper",
                toolbarContents: () => (
                  <div className="custom-toolbar">
                    <div className="toolbar-group">
                      <UndoRedo />
                      <div className="toolbar-divider" />
                      <BoldItalicUnderlineToggles />
                      <div className="toolbar-divider" />
                      <BlockTypeSelect />
                      <ListsToggle />
                      <CodeToggle />
                      <CreateLink />
                    </div>

                    <div className="toolbar-spacer" />

                    <div className="toolbar-group right-actions">
                      <span className="last-edited-text">{}</span>

                      <FolderPicker
                        onAssign={handleAssignFolder}
                        currentFolderId={folderId}
                      />

                      <DeleteButton onDelete={handleDelete} />

                      <Button
                        onClick={handleSave}
                        text="Save Changes"
                        variant="save"
                      />

                      <div className="toolbar-divider" />

                      <button hidden={!canRecord} onClick={handleMicClick}>
                        {status === "recording" ? (
                          <LuMicOff color="green" size={25} />
                        ) : (
                          <LuMic size={25} />
                        )}
                      </button>
                    </div>
                  </div>
                ),
              }),
            ]}
          />

          <input
            type="text"
            className="note-title-input"
            placeholder="Note Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <AIToolsAction
            onFormat={handleAiFormat}
            onGenFlashcard={handleGenFlashcards}
            onTranscribe={handleMicClick}
          />
        </>
      )}
    </section>
  );
}

export default NoteEditor;

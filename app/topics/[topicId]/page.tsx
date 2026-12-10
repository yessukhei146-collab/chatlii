"use client";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import { Pangolin } from "next/font/google";
import { Topic } from "@/app/api/utils";
import { UploadButton } from "@/lib/uploadthing";
import { Button } from "@/components/ui/button";
import { getToken } from "@clerk/nextjs";
import { useAuth } from "@clerk/nextjs";
import Markdown from "react-markdown";
import TextareaAutosize from "react-textarea-autosize";
import {
  Check,
  Copy,
  ImagePlus,
  Loader2,
  Search,
  SendHorizontal,
  Smile,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";

// Look-alike used on devices that don't have Segoe Print
const fallbackHand = Pangolin({
  weight: "400",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-hand",
});

const FONT = `${fallbackHand.variable} [font-family:'Segoe_Print',var(--font-hand),cursive]`;

const EMOJIS = ["😀", "😂", "😍", "🔥", "👍", "🎉", "🤔", "😢"];

// Colors from the swan painting. Scoped to this page only.
// Light: aged canvas, sage and olive. Dark: black water, moss and autumn gold.
const PALETTE =
  "text-foreground [--background:#e2d9bd] [--foreground:#2a2519] [--primary:#3a4128] [--primary-foreground:#f6f0df] [--muted:#c9c0a1] [--muted-foreground:#4f4835] [--accent:#c9c0a1] [--accent-foreground:#2a2519] [--border:#a8844a66] [--input:#a8844a66] [--ring:#a8844a] " +
  "dark:[--background:#121109] dark:[--foreground:#ece4cc] dark:[--primary:#9c7436] dark:[--primary-foreground:#17130a] dark:[--muted:#222116] dark:[--muted-foreground:#aa9f80] dark:[--accent:#222116] dark:[--accent-foreground:#ece4cc] dark:[--border:#a8844a4d] dark:[--input:#a8844a4d]";

// Sky, water and riverbank, with a touch of autumn foliage in one corner
const BACKDROP =
  "bg-[#b3ae8e] bg-[radial-gradient(circle_at_10%_5%,#b9853a40,transparent_40%),linear-gradient(180deg,#cbc3a2_0%,#b3ae8e_45%,#8f9274_100%)] " +
  "dark:bg-[#080805] dark:bg-[radial-gradient(circle_at_10%_5%,#8a5f1f59,transparent_42%),linear-gradient(180deg,#1b190f_0%,#060604_45%,#090a06_65%,#181c11_100%)]";

// Markdown inherits the bubble's text color
const MARKDOWN =
  "break-words text-sm leading-relaxed [&_p]:whitespace-pre-wrap [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-bold [&_h3]:font-semibold [&_blockquote]:border-l-2 [&_blockquote]:border-current [&_blockquote]:pl-3 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-black/10 [&_code]:px-1 [&_pre]:overflow-x-auto";

export default function TopicPage() {
  const [topic, setTopic] = useState<Topic | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState("");
  const [posts, setPosts] = useState<any[]>([]);
  const params = useParams();
  const topicId = params.topicId;
  const { userId } = useAuth();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [starred, setStarred] = useState<string[]>([]);
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [copiedId, setCopiedId] = useState("");
  const [youtubeId, setYoutubeId] = useState<string | null>("");
  useEffect(() => {
    const youtubeId = extractYouTubeId(message);
    setYoutubeId(youtubeId);
  }, [message]);
  function extractYouTubeId(text: string): string | null {
    const regex =
      /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

    const match = text.match(regex);
    return match ? match[1] : null;
  }

  async function sendMessage() {
    const text = message;
    const image = imageUrl;
    const video = youtubeId;
    if (!text.trim() && !image) return;

    // Show the message right away, before the server answers
    const tempId = `temp-${Date.now()}`;
    setPosts((prev) => [
      ...prev,
      {
        _id: tempId,
        message: text,
        image,
        youtubeId: video,
        createdAt: new Date().toISOString(),
        user: { clerkId: userId },
        pending: true,
      },
    ]);
    setMessage("");
    setImageUrl("");
    setShowEmojis(false);
    setSearch("");
    setOnlyStarred(false);

    try {
      const token = await getToken();
      await axios.post(
        "/api/posts",
        { topicId, message: text, image, youtubeId: video },
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch {
      // Sending failed: remove the bubble and give the text back
      setPosts((prev) => prev.filter((p) => p._id !== tempId));
      setMessage((current) => current || text);
      setImageUrl((current) => current || image);
      alert("Мессеж илгээгдсэнгүй. Дахин оролдоно уу.");
      return;
    }

    // Swap the temporary bubble for the saved one
    try {
      const res = await axios.get(`/api/posts?topicId=${topicId}`);
      setPosts((prev) => [
        ...res.data,
        ...prev.filter((p) => p.pending && p._id !== tempId),
      ]);
    } catch {}
  }

  function getTopic() {
    axios.get(`/api/topics/${topicId}`).then((res) => setTopic(res.data));
  }
  function getPosts() {
    axios
      .get(`/api/posts?topicId=${topicId}`)
      .then((res) => setPosts(res.data));
  }
  useEffect(() => {
    getTopic();
    getPosts();
  }, []);

  // Stars are saved in this browser only
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`starred-${topicId}`);
      setStarred(saved ? JSON.parse(saved) : []);
    } catch {
      setStarred([]);
    }
  }, [topicId]);

  function toggleStar(id: string) {
    const next = starred.includes(id)
      ? starred.filter((s) => s !== id)
      : [...starred, id];
    setStarred(next);
    try {
      localStorage.setItem(`starred-${topicId}`, JSON.stringify(next));
    } catch {}
  }

  async function copyMessage(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(""), 1500);
    } catch {}
  }

  const visiblePosts = posts.filter(
    (post: any) =>
      (!onlyStarred || starred.includes(post._id)) &&
      (post.message ?? "").toLowerCase().includes(search.toLowerCase()),
  );

  // Keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [posts, topic]);

  if (!topic) {
    return (
      <div
        className={`flex h-dvh items-center justify-center text-muted-foreground ${FONT} ${PALETTE} ${BACKDROP}`}
      >
        <Loader2 className="mr-2 size-5 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <div className={`h-dvh w-full sm:p-3 ${FONT} ${PALETTE} ${BACKDROP}`}>
      <div className="mx-auto flex h-full max-w-3xl flex-col sm:rounded-md sm:border-[6px] sm:border-double sm:border-[#5a3a22] sm:shadow-2xl sm:ring-2 sm:ring-black sm:outline sm:outline-1 sm:-outline-offset-[10px] sm:outline-white/50">
        {/* Header */}
        <header className="flex items-center gap-2 border-b border-white/20 bg-[#0b0b0a] px-3 py-3 text-white">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-lg text-black ring-1 ring-[#a8844a] ring-offset-2 ring-offset-transparent">
            {topic.title?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-semibold tracking-wide">
              {topic.title}
            </h1>
            <p className="text-xs italic text-white/60">
              {posts.length} {posts.length === 1 ? "thought" : "thoughts"}{" "}
              shared
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-white/10 hover:text-white"
            aria-label="Search messages"
            onClick={() => {
              setShowSearch(!showSearch);
              setSearch("");
            }}
          >
            <Search className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-white/10 hover:text-white"
            aria-label="Show starred only"
            aria-pressed={onlyStarred}
            onClick={() => setOnlyStarred(!onlyStarred)}
          >
            <Star
              className={`size-5 ${onlyStarred ? "fill-[#d0a04a] text-[#d0a04a]" : ""}`}
            />
          </Button>
        </header>

        {showSearch && (
          <input
            autoFocus
            className="mx-4 mt-3 rounded-full border bg-background/70 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            placeholder="Search messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        )}

        <div
          aria-hidden
          className="flex items-center gap-3 px-6 pt-3 text-[#a8844a]"
        >
          <span className="h-px flex-1 bg-current" />
          <span className="text-lg leading-none">❦</span>
          <span className="h-px flex-1 bg-current" />
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
          {visiblePosts.length === 0 && (
            <p className="pt-10 text-center italic text-muted-foreground">
              {posts.length === 0
                ? "No messages yet. Start the conversation."
                : onlyStarred && !search
                  ? "No starred messages yet. Tap a star to save one."
                  : "No messages match."}
            </p>
          )}

          {visiblePosts.map((post: any) => {
            // Change clerkId to whatever field holds the Clerk user ID
            const isMine = !!userId && post.user?.clerkId === userId;

            return (
              <div
                key={post._id}
                className={`group flex items-end gap-2 ${isMine ? "justify-end" : "justify-start"}`}
              >
                {!isMine && (
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-sm">
                    {post.user?.name?.charAt(0).toUpperCase() ?? "?"}
                  </div>
                )}
                <div
                  className={`min-w-0 max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                    post.youtubeId ? "w-full" : ""
                  } ${post.pending ? "opacity-60" : ""} ${
                    isMine
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm border border-black/20 bg-[#f7f4ec] text-[#11100c]"
                  }`}
                >
                  {!isMine && (
                    <p className="mb-0.5 text-xs font-semibold opacity-70">
                      {post.user?.name}
                    </p>
                  )}
                  {post.image && (
                    <img
                      src={post.image}
                      alt="Attachment"
                      className="my-1 max-h-64 rounded-lg object-cover"
                    />
                  )}
                  {post.youtubeId && (
                    <iframe
                      className="my-2 aspect-video w-full rounded-lg"
                      src={`https://www.youtube.com/embed/${post.youtubeId}`}
                      title="YouTube video player"
                      allow="encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                  {post.message && (
                    <div className={MARKDOWN}>
                      <Markdown>{post.message}</Markdown>
                    </div>
                  )}
                  {post.createdAt && (
                    <div className="mt-1 text-right text-[10px] opacity-60">
                      {new Date(post.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  )}
                </div>

                {/* Message actions */}
                <div
                  className={`flex shrink-0 gap-1 text-muted-foreground ${isMine ? "order-first" : ""}`}
                >
                  <button
                    type="button"
                    aria-label="Star message"
                    aria-pressed={starred.includes(post._id)}
                    onClick={() => toggleStar(post._id)}
                    className="rounded-full p-1 transition hover:bg-muted active:scale-125"
                  >
                    <Star
                      className={`size-4 ${starred.includes(post._id) ? "fill-[#d0a04a] text-[#d0a04a]" : ""}`}
                    />
                  </button>
                  <button
                    type="button"
                    aria-label="Copy message"
                    onClick={() => copyMessage(post._id, post.message)}
                    className="rounded-full p-1 hover:bg-muted md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100"
                  >
                    {copiedId === post._id ? (
                      <Check className="size-4" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <div className="px-3 pb-4 pt-2">
          {imageUrl && (
            <div className="relative mb-2 w-fit">
              <img
                src={imageUrl}
                alt="Uploaded"
                className="h-20 rounded-lg border object-cover"
              />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => setImageUrl("")}
                className="absolute -right-2 -top-2 rounded-full bg-primary p-1 text-primary-foreground"
              >
                <X className="size-3" />
              </button>
            </div>
          )}

          {showEmojis && (
            <div className="mb-2 flex flex-wrap gap-1">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setMessage((m) => m + emoji)}
                  className="rounded-full p-1.5 text-xl transition hover:scale-125 hover:bg-muted"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-end gap-1 rounded-3xl border border-border bg-background/80 p-2 shadow-lg backdrop-blur focus-within:ring-2 focus-within:ring-ring">
            <UploadButton
              className="shrink-0"
              endpoint="imageUploader"
              appearance={{
                button:
                  "size-10 rounded-full bg-transparent text-primary hover:bg-muted focus-within:ring-ring",
                allowedContent: "hidden",
              }}
              content={{
                button({ isUploading }) {
                  return isUploading ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <ImagePlus className="size-5" aria-label="Add image" />
                  );
                },
              }}
              onClientUploadComplete={(res) => {
                setImageUrl(res[0].ufsUrl);
              }}
              onUploadError={(error) => {
                alert(error.message);
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Emojis"
              aria-expanded={showEmojis}
              className="size-10 shrink-0 rounded-full text-primary"
              onClick={() => setShowEmojis(!showEmojis)}
            >
              <Smile className="size-5" />
            </Button>
            <TextareaAutosize
              minRows={1}
              maxRows={5}
              className="min-w-0 flex-1 resize-none bg-transparent px-1 py-2.5 text-base outline-none"
              placeholder="Write your thoughts here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button
              size="icon"
              aria-label="Send"
              className="size-10 shrink-0 rounded-full"
              onClick={sendMessage}
            >
              <SendHorizontal className="size-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

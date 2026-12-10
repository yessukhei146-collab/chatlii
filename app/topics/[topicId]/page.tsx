"use client";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import { Topic } from "@/app/api/utils";
import { UploadButton } from "@/lib/uploadthing";
import { Button } from "@/components/ui/button";
import { getToken } from "@clerk/nextjs";
import { useAuth } from "@clerk/nextjs";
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

const EMOJIS = ["😀", "😂", "😍", "🔥", "👍", "🎉", "🤔", "😢"];

export default function TopicPage() {
  const [topic, setTopic] = useState<Topic | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState("");
  const [posts, setPosts] = useState([]);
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

  async function sendMessage() {
    const token = await getToken();
    axios.post(
      "/api/posts",
      {
        topicId,
        message,
        image: imageUrl,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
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
      <div className="flex h-dvh items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 border-b px-4 py-3 dark:bg-gray-800">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
          {topic.title?.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold">{topic.title}</h1>
          <p className="text-xs text-muted-foreground">
            {posts.length} {posts.length === 1 ? "message" : "messages"}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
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
          aria-label="Show starred only"
          aria-pressed={onlyStarred}
          onClick={() => setOnlyStarred(!onlyStarred)}
        >
          <Star
            className={`size-5 ${onlyStarred ? "fill-yellow-400 text-yellow-400" : ""}`}
          />
        </Button>
      </header>

      {showSearch && (
        <input
          autoFocus
          className="mx-4 mt-3 rounded-full border bg-transparent px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          placeholder="Search messages..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {visiblePosts.length === 0 && (
          <p className="pt-10 text-center text-sm text-muted-foreground">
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
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold dark:bg-gray-700">
                  {post.user?.name?.charAt(0).toUpperCase() ?? "?"}
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                  isMine
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm bg-muted dark:bg-gray-800"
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
                <p className="whitespace-pre-wrap break-words text-sm">
                  {post.message}
                </p>
                {post.createdAt && (
                  <p className="mt-1 text-right text-[10px] opacity-60">
                    {new Date(post.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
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
                  className="rounded-full p-1 transition active:scale-125 hover:bg-muted"
                >
                  <Star
                    className={`size-4 ${starred.includes(post._id) ? "fill-yellow-400 text-yellow-400" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  aria-label="Copy message"
                  onClick={() => copyMessage(post._id, post.message)}
                  className="rounded-full p-1 hover:bg-muted md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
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
      <div className="border-t px-3 py-3">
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

        <div className="flex items-end gap-2 rounded-3xl border bg-background p-2 focus-within:ring-2 focus-within:ring-ring dark:bg-gray-800">
          <UploadButton
            className="shrink-0"
            endpoint="imageUploader"
            appearance={{
              button:
                "size-10 rounded-full bg-transparent text-primary hover:bg-muted focus-within:ring-ring dark:hover:bg-gray-700",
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
          <textarea
            rows={1}
            className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none dark:text-white"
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
  );
}

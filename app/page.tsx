"use client";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { Topic } from "./api/utils";
import { ModeToggle } from "@/components/ui/toggle";
import { UserButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function NewTopic({ onAddTopic }: { onAddTopic: () => void }) {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { getToken } = useAuth();

  async function saveTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      const token = await getToken();
      await axios.post(
        "/api/topics",
        { title: title.trim() },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      setTitle("");
      setIsOpen(false);
      onAddTopic();
    } catch (err) {
      console.error("Failed to create topic:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button
        variant="outline"
        className="dark:bg-black dark:text-white text-lg m-1.5"
        onClick={() => setIsOpen(true)}
      >
        New Topic
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-sm">
          <form onSubmit={saveTopic}>
            <DialogHeader>
              <DialogTitle>New Topic</DialogTitle>
            </DialogHeader>
            <FieldGroup className="my-4">
              <Field>
                <Label htmlFor="topicTitle">Topic title</Label>
                <Input
                  disabled={loading}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  id="topicTitle"
                  name="title"
                  placeholder="Enter a topic title"
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={loading}
                variant="outline"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading || !title.trim()}>
                {loading ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Home() {
  const [topics, setTopics] = useState<Topic[]>([]);

  async function getTopics() {
    try {
      const res = await axios.get("/api/topics");
      setTopics(res.data);
    } catch (err) {
      console.error("Failed to load topics:", err);
    }
  }

  useEffect(() => {
    getTopics();
  }, []);

  return (
    <div>
      <div className="flex items-center flex-row-reverse justify-between mb-4 bg-black/90 dark:bg-white text-black">
        <div className="flex items-center gap-2 pr-3">
          <ModeToggle />
          <div className="dark:bg-black rounded-md flex items-center">
            <UserButton />
          </div>
        </div>

        <NewTopic onAddTopic={getTopics} />
      </div>

      {topics.map((topic: Topic) => {
        const authorName = topic.user?.name ?? "Unknown User";
        const initials = authorName
          .split(" ")
          .map((part: string) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

        return (
          <div
            className="flex items-center justify-between hover:text-2xl border dark:border-amber-50 border-black text-xl m-2 p-2 rounded-md max-w-xl w-full mx-auto mt-4"
            key={topic._id}
          >
            <Link href={`/topics/${topic._id}`}>{topic.title}</Link>
            <div className="flex items-center gap-2">
              <Avatar>
                <AvatarImage src={topic.user?.imageUrl} alt={authorName} />
                <AvatarFallback>{initials || "U"}</AvatarFallback>
              </Avatar>
              <div>
                {topic.user?.name ?? (
                  <span className="opacity-50 text-lg">Unknown User</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

"use client";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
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
import { getToken, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@clerk/nextjs";

export function NewTopic({ onAddTopic }: { onAddTopic: () => void }) {
  //typescript definition//
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();

  const [isOpen, setIsOpen] = useState(false);
  async function SaveTopic() {
    setLoading(true);
    const token = await getToken();
    axios
      .post(
        "/api/topics",
        {
          title,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      .then(() => setLoading(false));
    setIsOpen(false);
    onAddTopic();
    setTitle("");
  }
  return (
    <div>
      <Button
        variant="outline"
        className="dark:bg-black dark:text-white text-lg m-1.5 "
        onClick={() => setIsOpen(true)}
      >
        New Topic
      </Button>

      <Dialog open={isOpen} onOpenChange={() => setIsOpen(false)}>
        <form>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>New Topic</DialogTitle>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <Label htmlFor="topicTitle">Topic title</Label>
                <Input
                  disabled={loading}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  id="topicTitle"
                  name="name"
                  defaultValue="Pedro Duarte"
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button
                onClick={() => setIsOpen(false)}
                disabled={loading}
                variant="outline"
              >
                Cancel
              </Button>

              <Button type="button" disabled={loading} onClick={SaveTopic}>
                Save changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </form>
      </Dialog>
    </div>
  );
}
export default function Home() {
  const [topics, setTopics] = useState([]);
  function getTopics(onAddTopic?: () => void) {
    axios.get("/api/topics").then((res) => setTopics(res.data));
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
      {topics.map((topic: Topic) => (
        <div
          className="flex items-center justify-between hover:text-2xl border-1 dark:border-amber-50 border-black  text-xl m-2 p-2 rounded-md w-150 mx-auto mt-4"
          key={topic._id}
        >
          <Link href={`/topics/${topic._id}`}>{topic.title}</Link>
          <div className="flex items-center gap-2">
            <Avatar>
              <AvatarImage src="https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ29vZ2xlL2ltZ18zTXdpdVRSNG1VbThmUngza0prYjU3TTJYeU4ifQ?width=160" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <div>
              {topic.user?.name ?? (
                <span className="opacity-50 text-lg">Unknown User</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

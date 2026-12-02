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

export function NewTopic() {
  const [title, SetTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  function SaveTopic() {
    setLoading(true);
    axios.post("/api/topics", { title }).then(() => setLoading(false));
    setIsOpen(false);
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

      <Dialog open={isOpen}>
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
                  onChange={(e) => SetTitle(e.target.value)}
                  id="topicTitle"
                  name="name"
                  defaultValue="Pedro Duarte"
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose
                render={
                  <Button
                    onClick={() => setIsOpen(false)}
                    disabled={loading}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                }
              />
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
  useEffect(() => {
    axios.get("/api/topics").then((res) => setTopics(res.data));
  }, []);
  return (
    <div>
      <div className="flex items-center flex-row-reverse justify-between mb-4 bg-black dark:bg-white text-black">
        <ModeToggle />

        <NewTopic />
      </div>
      {topics.map((topic: Topic) => (
        <div className="flex items-center justify-center" key={topic._id}>
          {topic.title}
        </div>
      ))}
    </div>
  );
}

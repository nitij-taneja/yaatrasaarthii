import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CompleteTaskModal({
  open,
  onClose,
  task,
  onSubmit,
}: any) {
  const [feedback, setFeedback] = useState("");
  const [file, setFile] = useState<File | null>(null);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Complete Task</DialogTitle>
        </DialogHeader>

        <p className="text-sm font-medium">{task.title}</p>

        <Textarea
          placeholder="How did this eco task feel?"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />

        <Input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <Button
          disabled={!feedback || !file}
          onClick={() => onSubmit({ feedback, file })}
        >
          Submit Task
        </Button>
      </DialogContent>
    </Dialog>
  );
}

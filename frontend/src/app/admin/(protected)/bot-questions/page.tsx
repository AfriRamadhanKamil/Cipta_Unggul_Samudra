"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { BotQuestionForm } from "@/components/admin/ContentForms";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Modal } from "@/components/ui/Modal";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { getApiErrorMessage } from "@/lib/api_client";
import { botQuestionService } from "@/services/api.service";
import type { BotQuestionItem, CreateBotQuestionPayload } from "@/types/content.types";
import { useToast } from "@/components/ui/ToastProvider";

type QuestionOrderRow = BotQuestionItem;

export default function BotQuestionsPage() {
  const toast = useToast();
  const [editor, setEditor] = useState<QuestionOrderRow | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<QuestionOrderRow | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [movingId, setMovingId] = useState<string | null>(null);
  const query = useAsyncQuery("admin-bot-questions", () =>
    botQuestionService.list({ page: 1, limit: 100, sort_by: "step_order", order: "asc" }),
  );

  async function saveQuestion(payload: CreateBotQuestionPayload) {
    setIsSaving(true);
    try {
      if (editor === "new") {
        await botQuestionService.create(payload);
        toast.success("Pertanyaan bot berhasil ditambahkan.");
      } else if (editor) {
        await botQuestionService.update(editor.id, payload);
        toast.success("Pertanyaan bot berhasil diperbarui.");
      }
      setEditor(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleActive(question: QuestionOrderRow) {
    try {
      await botQuestionService.update(question.id, { is_active: !question.is_active });
      toast.success("Status pertanyaan diperbarui.");
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    }
  }

  async function moveQuestion(index: number, direction: -1 | 1) {
    const current = query.data;
    if (!current) return;
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= current.items.length) return;
    const previousItems = current.items;
    const reordered = [...previousItems];
    [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    const normalized = reordered.map((question, itemIndex) => ({
      ...question,
      step_order: itemIndex + 1,
    }));
    setMovingId(previousItems[index]?.id ?? null);
    query.updateData((data) => ({ ...data, items: normalized }));
    try {
      await botQuestionService.reorder(
        normalized.map((question) => ({ id: question.id, step_order: question.step_order })),
      );
      toast.success("Urutan pertanyaan diperbarui.");
      query.refetch();
    } catch (reason: unknown) {
      query.updateData((data) => ({ ...data, items: previousItems }));
      toast.error(getApiErrorMessage(reason));
    } finally {
      setMovingId(null);
    }
  }

  async function deleteQuestion() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await botQuestionService.remove(pendingDelete.id);
      toast.success("Pertanyaan berhasil dihapus.");
      setPendingDelete(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsDeleting(false);
    }
  }

  const columns: Array<DataTableColumn<QuestionOrderRow>> = [
    {
      key: "step",
      header: "Urutan",
      render: (question) => {
        const index = query.data?.items.findIndex((item) => item.id === question.id) ?? -1;
        return (
          <div className="flex items-center gap-1">
            <span className="min-w-6 font-bold">{question.step_order}</span>
            <Button type="button" variant="ghost" aria-label="Naikkan pertanyaan" disabled={index <= 0 || movingId !== null} onClick={() => void moveQuestion(index, -1)}><ArrowUp aria-hidden="true" size={16} /></Button>
            <Button type="button" variant="ghost" aria-label="Turunkan pertanyaan" disabled={index < 0 || index >= (query.data?.items.length ?? 0) - 1 || movingId !== null} onClick={() => void moveQuestion(index, 1)}><ArrowDown aria-hidden="true" size={16} /></Button>
          </div>
        );
      },
    },
    { key: "field", header: "Field", render: (question) => <div><p className="font-semibold text-brand-primary">{question.field_label}</p><p className="text-xs text-text-muted">{question.field_key}</p></div> },
    { key: "question", header: "Teks pertanyaan", render: (question) => <p className="max-w-sm text-sm">{question.question_text}</p> },
    { key: "active", header: "Status", render: (question) => <Button type="button" variant="ghost" onClick={() => void toggleActive(question)}><Badge variant={question.is_active ? "success" : "neutral"}>{question.is_active ? "Aktif" : "Nonaktif"}</Badge></Button> },
    { key: "required", header: "Wajib", render: (question) => question.is_required ? "Ya" : "Tidak" },
    { key: "actions", header: "Aksi", render: (question) => <div className="flex gap-1"><Button type="button" variant="ghost" aria-label="Edit pertanyaan" onClick={() => setEditor(question)}><Pencil aria-hidden="true" size={17} /></Button><Button type="button" variant="ghost" aria-label="Hapus pertanyaan" onClick={() => setPendingDelete(question)}><Trash2 aria-hidden="true" size={17} /></Button></div> },
  ];

  return (
    <>
      <PageHeading
        title="Pertanyaan WA Bot"
        description="Atur field yang ditanyakan bot kepada pelanggan serta urutannya."
        action={<Button type="button" onClick={() => setEditor("new")}><Plus aria-hidden="true" size={18} /> Tambah pertanyaan</Button>}
      />
      {query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : query.isLoading ? (
        <SkeletonGrid />
      ) : !query.data?.items.length ? (
        <EmptyState message="Belum ada pertanyaan bot yang dikonfigurasi." actionLabel="Tambah pertanyaan" onAction={() => setEditor("new")} />
      ) : (
        <DataTable columns={columns} rows={query.data.items} getRowKey={(question) => question.id} />
      )}
      <Modal open={editor !== null} title={editor === "new" ? "Tambah pertanyaan" : "Edit pertanyaan"} onClose={() => setEditor(null)} size="lg">
        {editor !== null && <BotQuestionForm key={editor === "new" ? "new-question" : editor.id} initial={editor === "new" ? undefined : editor} isSaving={isSaving} onCancel={() => setEditor(null)} onSave={saveQuestion} />}
      </Modal>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Hapus pertanyaan?"
        message={`Pertanyaan "${pendingDelete?.field_label ?? ""}" akan dihapus dari alur bot.`}
        isLoading={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void deleteQuestion()}
      />
    </>
  );
}

"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function BelegeUploadPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");

  const uploadFile = useCallback(
    async (file: File) => {
      setUploading(true);
      setStatus("Hochgeladen…");

      const formData = new FormData();
      formData.append("file", file);

      try {
        setStatus("Wird analysiert…");
        const res = await fetch("/api/receipts/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (!res.ok) {
          addToast(data.error ?? "Upload fehlgeschlagen", "error");
          setStatus("Fehler");
          setUploading(false);
          return;
        }

        setStatus("Analyse abgeschlossen");
        addToast("Beleg erfolgreich hochgeladen", "success");
        router.push(`/belege/${data.id}`);
      } catch {
        addToast("Upload fehlgeschlagen", "error");
        setStatus("Fehler");
      } finally {
        setUploading(false);
      }
    },
    [addToast, router]
  );

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Beleg hochladen</h1>
        <p className="text-gray-600 mt-1">
          PDF, JPG, JPEG oder PNG – max. 10 MB
        </p>
      </div>

      <Card>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
            dragging
              ? "border-primary-500 bg-primary-50"
              : "border-gray-300 hover:border-primary-400"
          }`}
        >
          <div className="text-4xl mb-4" aria-hidden="true">
            📄
          </div>
          <p className="text-gray-700 font-medium mb-2">
            Datei hierher ziehen oder auswählen
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Erlaubte Formate: PDF, JPG, JPEG, PNG
          </p>
          <label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />
            <Button type="button" loading={uploading} disabled={uploading}>
              Datei auswählen
            </Button>
          </label>
        </div>

        {status && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
            Status: <strong>{status}</strong>
          </div>
        )}
      </Card>
    </div>
  );
}

"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import styles from "./upload.module.css";
import { Upload as UploadIcon, FileImage } from "lucide-react";

export default function NewPrescriptionPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (!selected.type.startsWith('image/')) {
        setError("Please select an image file (JPEG, PNG).");
        return;
      }
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = () => {
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      if (!dropped.type.startsWith('image/')) {
        setError("Please drop an image file (JPEG, PNG).");
        return;
      }
      setFile(dropped);
      setPreview(URL.createObjectURL(dropped));
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Upload failed");
      }

      const data = await res.json();
      router.push(`/dashboard/clinical/review/${data.prescriptionId}`);
    } catch (err: any) {
      setError(err.message || "An error occurred during upload");
      setIsUploading(false);
    }
  };

  return (
    <div className={`${styles.container} animate-fade-in`}>
      <div className={styles.header}>
        <h1 className={styles.title}>Digitize Prescription</h1>
        <p className={styles.subtitle}>Upload a handwritten prescription to extract medications via AI.</p>
      </div>

      <div className={`${styles.uploadCard} glass-panel`}>
        {error && <div className={styles.error}>{error}</div>}

        {!preview ? (
          <div 
            className={`${styles.dropzone} ${isDragActive ? styles.active : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <UploadIcon size={48} className={styles.uploadIcon} />
            <div className={styles.uploadText}>Click or drag to upload</div>
            <div className={styles.uploadSubtext}>Supports JPG, PNG (Max 5MB)</div>
            <input 
              type="file" 
              accept="image/*" 
              className={styles.fileInput}
              ref={fileInputRef}
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className={styles.previewArea}>
            <img src={preview} alt="Prescription preview" className={styles.previewImage} />
            <button 
              onClick={handleSubmit} 
              className={styles.submitBtn} 
              disabled={isUploading}
            >
              {isUploading ? 'Extracting via AI...' : 'Run AI Extraction'}
            </button>
            <button 
              type="button" 
              onClick={() => { setFile(null); setPreview(null); }}
              className={styles.submitBtn}
              style={{ background: 'transparent', border: '1px solid var(--surface-glass-border)', color: 'var(--text-main)', marginTop: '-1rem' }}
              disabled={isUploading}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

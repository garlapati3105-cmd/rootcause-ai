import React, { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "../ui/Toast";

interface LogUploaderProps {
  value: string;
  onChange: (value: string) => void;
}

export const LogUploader: React.FC<LogUploaderProps> = ({ value, onChange }) => {
  const { toast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    const fileExtension = file.name.split(".").pop()?.toLowerCase();
    if (!["log", "txt", "json"].includes(fileExtension || "")) {
      toast("Invalid File Format", "Supported formats are .log, .txt, and .json", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onChange(text);
      toast("File Uploaded", `Successfully loaded ${file.name} (${Math.round(file.size / 1024)} KB)`, "success");
    };
    reader.onerror = () => {
      toast("Upload Failed", "Could not read the uploaded log file", "error");
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleContainerClick = () => {
    // If user clicked the upload drop zone icon/text
    fileInputRef.current?.click();
  };

  // Compute number of lines for fake line numbers
  const lineCount = value.split("\n").length;
  const lineNumbers = Array.from({ length: Math.max(lineCount, 6) }, (_, i) => i + 1);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center select-none">
        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Incident Logs & Stack Traces
        </label>
        <span className="text-[10px] text-slate-500 font-medium">
          Drag & drop .log, .txt, or .json files
        </span>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-xl border transition-all duration-300 group overflow-hidden ${
          isDragging
            ? "border-blue-500 bg-blue-500/5 ring-1 ring-blue-500/30"
            : "border-slate-800/80 bg-slate-950/40 hover:border-slate-700/80"
        }`}
      >
        {/* Editor Wrapper */}
        <div className="flex font-mono text-xs leading-relaxed min-h-[220px]">
          {/* Line Numbers column */}
          <div className="py-3 px-3 bg-slate-950/60 border-r border-slate-900/80 text-slate-600 select-none text-right w-10 flex-shrink-0">
            {lineNumbers.map((num) => (
              <div key={num} className="h-5">
                {num}
              </div>
            ))}
          </div>

          {/* Text Area */}
          <div className="flex-grow relative">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Paste incident log outputs, server execution traces, stack traces, or drop log files here..."
              className="w-full h-full min-h-[220px] py-3 px-4 bg-transparent text-slate-200 placeholder-slate-600 focus:outline-none resize-y font-mono text-xs leading-5 border-none align-top"
              spellCheck={false}
            />

            {/* Overlaid drag status info */}
            {value.length === 0 && !isDragging && (
              <div
                onClick={handleContainerClick}
                className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 cursor-pointer select-none bg-slate-950/20 hover:bg-slate-950/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-center mb-3 text-slate-400 group-hover:text-blue-400 group-hover:border-blue-500/30 transition-all duration-300 shadow-md">
                  <Upload className="w-4 h-4" />
                </div>
                <p className="text-[11px] text-slate-400 font-semibold">
                  Paste logs directly or <span className="text-blue-400 group-hover:underline">browse file</span>
                </p>
                <p className="text-[10px] text-slate-600 mt-1">
                  Drag and drop files to auto-upload
                </p>
              </div>
            )}

            {isDragging && (
              <div className="absolute inset-0 bg-blue-950/60 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-blue-500 rounded-r-xl select-none pointer-events-none">
                <FileText className="w-8 h-8 text-blue-400 animate-bounce mb-2" />
                <p className="text-xs text-blue-200 font-bold uppercase tracking-wider">
                  Drop file here to import logs
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Action footer */}
        <div className="flex justify-between items-center px-4 py-2 border-t border-slate-900 bg-slate-950/60 text-[10px] text-slate-500 select-none">
          <div className="flex items-center gap-1.5">
            {value.length > 0 ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                <span className="text-slate-400 font-medium">{lineCount} lines loaded</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-slate-500">Editor is empty</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleContainerClick}
            className="flex items-center gap-1 hover:text-slate-300 font-semibold transition-colors cursor-pointer"
          >
            <Upload className="w-3 h-3" />
            Upload File
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".log,.txt,.json"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

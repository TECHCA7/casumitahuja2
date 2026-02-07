import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquareReply, Sparkles, Copy, Download, Loader2, Upload, FileText, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function NoticeReply() {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [summary, setSummary] = useState("");
  const [generatedReply, setGeneratedReply] = useState("");
  const [fileName, setFileName] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid File",
        description: "Please upload a PDF or Image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload a file smaller than 2MB. Try compressing your PDF or Image.",
        variant: "destructive",
      });
      return;
    }

    setFileName(file.name);
    setIsProcessing(true);
    setSummary("");
    setGeneratedReply("");

    // Demo mode: show sample summary and reply
    setTimeout(() => {
      setSummary(
        `[Demo Mode - Notice analysis requires Supabase Edge Functions]\n\n` +
        `Document: ${file.name}\n\n` +
        `--- Sample Notice Summary ---\n\n` +
        `Notice Type: Income Tax - Intimation u/s 143(1)\n` +
        `Assessment Year: 2025-26\n` +
        `PAN: ABCPS1234K\n` +
        `Issue: Mismatch in TDS credit claimed vs Form 26AS\n` +
        `Amount in Dispute: Rs. 15,000\n` +
        `Due Date for Response: 30 days from date of notice\n\n` +
        `Note: Connect Supabase Edge Functions for real notice analysis.`
      );
      setGeneratedReply(
        `[Demo Mode - Reply generation requires Supabase Edge Functions]\n\n` +
        `--- Sample Draft Reply ---\n\n` +
        `To,\nThe Income Tax Officer,\nCPC, Bengaluru\n\n` +
        `Subject: Reply to Intimation u/s 143(1) for AY 2025-26\n\n` +
        `Respected Sir/Madam,\n\n` +
        `With reference to the above-mentioned intimation, I wish to submit that ` +
        `the TDS credit of Rs. 15,000 was correctly claimed as per the TDS certificate ` +
        `issued by the deductor. The same may be verified from the revised Form 26AS.\n\n` +
        `I request you to kindly rectify the demand raised.\n\n` +
        `Thanking you,\n` +
        `[Assessee Name]\n\n` +
        `Note: Connect Supabase Edge Functions for real reply generation.`
      );
      toast({
        title: "Demo Mode",
        description: "Showing sample output. Connect Supabase for real analysis.",
      });
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }, 2000);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedReply);
    toast({
      title: "Copied",
      description: "Reply copied to clipboard",
    });
  };

  const handleDownload = () => {
    const blob = new Blob([generatedReply], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `notice-reply-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSummary("");
    setGeneratedReply("");
    setFileName("");
  };

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-100px)] flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Notice Reply Generator</h1>
          <p className="text-muted-foreground mt-1">
            Upload a notice (PDF/Image) to automatically generate a summary and draft reply
          </p>
        </div>
        {(summary || generatedReply) && (
          <Button variant="outline" onClick={handleReset}>
            <RefreshCcw className="w-4 h-4 mr-2" />
            Start Over
          </Button>
        )}
      </div>

      {!summary && !generatedReply && !isProcessing ? (
        <Card className="flex-1 flex flex-col items-center justify-center border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Upload Notice Document</h3>
              <p className="text-muted-foreground mt-1 max-w-md mx-auto">
                Drag and drop your PDF or Image file here, or click to browse.
                We support Income Tax and GST notices.
              </p>
            </div>
            <Button size="lg" className="mt-4" onClick={() => fileInputRef.current?.click()}>
              <FileText className="w-4 h-4 mr-2" />
              Select File
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".pdf,image/*"
              onChange={handleFileSelect}
            />
          </CardContent>
        </Card>
      ) : isProcessing ? (
        <Card className="flex-1 flex items-center justify-center">
          <CardContent className="text-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
            <h3 className="text-xl font-semibold">Analyzing Notice...</h3>
            <p className="text-muted-foreground">
              Extracting text and generating professional reply. This may take a moment.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
          {/* Left Side: Summary */}
          <Card className="flex flex-col min-h-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5 text-blue-500" />
                Notice Summary
              </CardTitle>
              <CardDescription>
                Key details extracted from the uploaded document
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 p-0">
              <Textarea 
                className="h-full min-h-[400px] resize-none border-0 focus-visible:ring-0 p-6 rounded-none"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Summary will appear here..."
              />
            </CardContent>
          </Card>

          {/* Right Side: Reply */}
          <Card className="flex flex-col min-h-0 border-primary/20">
            <CardHeader className="pb-3 bg-primary/5">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Draft Reply
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownload}>
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
              <CardDescription>
                AI-generated professional reply draft
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 p-0">
              <Textarea 
                className="h-full min-h-[400px] resize-none border-0 focus-visible:ring-0 p-6 rounded-none font-mono text-sm"
                value={generatedReply}
                onChange={(e) => setGeneratedReply(e.target.value)}
                placeholder="Generated reply will appear here..."
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

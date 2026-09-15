import { motion } from "framer-motion";
import { Upload, FileText, AlertCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";

interface DataFallbackProps {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
  color: string;
  onUploadClick?: () => void;
  showUploadButton?: boolean;
}

export function DataFallback({
  icon: Icon,
  title,
  description,
  color,
  onUploadClick,
  showUploadButton = true,
}: DataFallbackProps) {
  const colorMap: Record<string, { bg: string; border: string; text: string; icon: string }> = {
    blue: {
      bg: "bg-[#FF5A48]/5",
      border: "border-[#FF5A48]/20",
      text: "text-[#FF5A48]",
      icon: "text-[#FF5A48]",
    },
    green: {
      bg: "bg-green-500/5",
      border: "border-green-500/20",
      text: "text-green-400",
      icon: "text-green-400",
    },
    purple: {
      bg: "bg-purple-500/5",
      border: "border-purple-500/20",
      text: "text-purple-400",
      icon: "text-purple-400",
    },
    orange: {
      bg: "bg-orange-500/5",
      border: "border-orange-500/20",
      text: "text-orange-400",
      icon: "text-orange-400",
    },
  };

  const colors = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className={`${colors.bg} ${colors.border} border-2 border-dashed h-full min-h-[280px] flex items-center justify-center`}>
        <CardContent className="flex flex-col items-center justify-center text-center p-8">
          {/* Icon */}
          <div className={`${colors.bg} rounded-full p-4 mb-4`}>
            <Icon className={`h-8 w-8 ${colors.icon}`} />
          </div>

          {/* Title */}
          <h3 className="text-xl font-outfit font-semibold text-white mb-2">
            {title}
          </h3>

          {/* Description */}
          <p className="text-sm text-zinc-400 mb-6 max-w-md">
            {description}
          </p>

          {/* Status Badge */}
          {/* <div className="flex items-center space-x-2 mb-6">
            <AlertCircle className="h-4 w-4 text-zinc-500" />
            <span className="text-xs text-zinc-500 font-medium">
              Data not available yet
            </span>
          </div> */}

          {/* Upload Button */}
          {showUploadButton && (
            <Button
              onClick={onUploadClick}
              className={`${colors.bg} ${colors.text} hover:${colors.bg} border ${colors.border} transition-all duration-300 group`}
              variant="outline"
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          )}

          {/* Alternative: Link to upload page */}
          {!showUploadButton && onUploadClick && (
            <button
              onClick={onUploadClick}
              className={`text-sm ${colors.text} hover:underline flex items-center space-x-1`}
            >
              <FileText className="h-4 w-4" />
              <span>Go to upload page</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}


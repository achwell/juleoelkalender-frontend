import Alert from "@/components/Alert";
import { useTranslation } from "react-i18next";

interface Props {
  onRetry: () => void;
}

const QueryLoadError = ({ onRetry }: Props) => {
  const { t } = useTranslation();

  return (
    <div className="w-full p-4">
      <Alert severity="error" text={t("queryLoadError.message")} />
      <button
        type="button"
        className="rounded-md bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={onRetry}
      >
        {t("queryLoadError.retry")}
      </button>
    </div>
  );
};

export default QueryLoadError;

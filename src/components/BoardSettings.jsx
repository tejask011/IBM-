import { useAITeacher } from "@/hooks/useAITeacher";

export const BoardSettings = () => {
  const english = useAITeacher((state) => state.english);
  const setEnglish = useAITeacher((state) => state.setEnglish);
  const clearMessages = useAITeacher((state) => state.clearMessages);

  return (
    <>
      {/* Display options */}
      <div className="absolute right-0 top-full flex flex-row gap-2 mt-20">
        <button
          className={`${
            english
              ? "text-white bg-slate-900/40 "
              : "text-white/45 bg-slate-700/20 "
          } py-4 px-10 text-4xl rounded-full transition-colors duration-500 backdrop-blur-md`}
          onClick={() => setEnglish(true)}
        >
          English
        </button>
        <button
          className={`${
            !english
              ? "text-white bg-slate-900/40 "
              : "text-white/45 bg-slate-700/20 "
          } py-4 px-10 text-4xl rounded-full transition-colors duration-500 backdrop-blur-md`}
          onClick={() => setEnglish(false)}
        >
          Tamil
        </button>
        <button
          className="text-red-400 bg-red-950/20 border border-red-500/20 py-4 px-10 text-4xl rounded-full hover:bg-red-600 hover:text-white transition-colors duration-500 backdrop-blur-md"
          onClick={clearMessages}
        >
          Clear Board
        </button>
      </div>
    </>
  );
};

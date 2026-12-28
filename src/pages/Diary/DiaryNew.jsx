import DiaryEditor from "../../components/Diary/DiaryEditor";
import { useNavigate } from "react-router-dom";
import { diaryApi } from "../../api/diaryApi";
import { PATHS } from "../../config/paths";
import { errorMessage } from "../../utils/errorMessage";

const DiaryNew = () => {
  const navigate = useNavigate();

  // 일기 저장 (생성)
  const handleSave = async (form) => {
    if (!form.title.trim()) {
      alert("제목을 입력해주세요.");
      return;
    }

    if (!form.todayDate) {
      alert("날짜를 입력해주세요.");
      return;
    }

    if (!form.content) {
      alert("내용을 입력해주세요.");
      return;
    }

    try {
      const res = await diaryApi.create(form);
      if (!res.data.success) {
        alert(res.data.message);
        return;
      }
      navigate(`${PATHS.diary}/${res.data.data.id}`, { replace: true });
    } catch (err) {
      console.error("일기 저장 실패:", err);
      alert(errorMessage(err, "서버 오류로 저장 실패"));
    }
  };

  return (
    <div>
      <DiaryEditor onSave={handleSave} />
    </div>
  );
};

export default DiaryNew;

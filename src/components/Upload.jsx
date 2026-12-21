import styles from "./Upload.module.css";

// 이용 방법 02번의 첨부 한 줄 (번호 칸 + 이름 + 조건)
const Upload = ({ number, label, help }) => {
  return (
    <li className={styles.upload}>
      <span className={styles.number}>{number}</span>
      <div className={styles.text}>
        <span className={styles.label}>{label}</span>
        {help && <span className={styles.help}>{help}</span>}
      </div>
    </li>
  );
};
export default Upload;

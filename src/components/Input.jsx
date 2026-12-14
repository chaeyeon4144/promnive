import styles from "./Input.module.css";

const Input = ({ label, placeholder }) => {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input type="text" className={styles.input} placeholder={placeholder} />
    </label>
  );
};
export default Input;

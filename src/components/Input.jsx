import styles from "./Input.module.css";

const Input = ({ label, placeholder, onChange, name }) => {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input
        type="text"
        className={styles.input}
        placeholder={placeholder}
        onChange={onChange}
        name={name}
      />
    </label>
  );
};
export default Input;

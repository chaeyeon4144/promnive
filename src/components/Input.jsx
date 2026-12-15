import styles from "./Input.module.css";

const Input = ({ label, placeholder, onChange, name, help }) => {
  return (
    <div className={styles.wrap}>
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
      {help && <p className={styles.help}>{help}</p>}
    </div>
  );
};
export default Input;

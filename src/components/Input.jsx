import styles from "./Input.module.css";

const Input = ({ label, placeholder, onChange, name, help, error, ref }) => {
  return (
    <div className={styles.wrap}>
      <label className={styles.field}>
        <span className={styles.label}>{label}</span>
        <input
          type="text"
          className={error ? `${styles.input} ${styles.error}` : styles.input}
          placeholder={placeholder}
          onChange={onChange}
          name={name}
          ref={ref}
        />
      </label>
      {error ? (
        <p className={styles.errorText}>{error}</p>
      ) : (
        help && <p className={styles.help}>{help}</p>
      )}
    </div>
  );
};
export default Input;

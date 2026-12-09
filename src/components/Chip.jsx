const Chip = ({ label, selected, onClick }) => {
  return (
    <button aria-pressed={selected} onClick={onClick}>
      {label}
    </button>
  );
};
export default Chip;

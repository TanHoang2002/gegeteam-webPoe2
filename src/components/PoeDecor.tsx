/* Tàn lửa (ember) bay nhẹ trên nền — hợp chất dark fantasy của POE 2 */
export function EmberField() {
  return (
    <div className="ember-field" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => <i key={i} />)}
    </div>
  );
}

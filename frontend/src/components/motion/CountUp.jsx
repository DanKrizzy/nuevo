import { useCountUp } from '../../hooks/useApiData.js';
import { formatNumber } from '../../lib/utils.js';

export default function CountUp({ value = 0, prefix = '', suffix = '', className = '', format = true }) {
  const { ref, value: current } = useCountUp(Number(value) || 0);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {format ? formatNumber(current) : current}
      {suffix}
    </span>
  );
}

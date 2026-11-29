import { ORDER_STATUS } from "@/constants/orderStatus.js";

export default function StatusBadge({ status }) {
  return <span className={`statut statut--${status}`}>{ORDER_STATUS[status] || status}</span>;
}

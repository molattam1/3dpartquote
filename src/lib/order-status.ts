type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

export function getOrderStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "PENDING":
      return "info";
    case "CONFIRMED":
    case "PROCESSING":
    case "PRINTING":
    case "QUALITY_CHECK":
    case "SHIPPED":
      return "warning";
    case "CANCELLED":
      return "danger";
    default:
      return "default";
  }
}

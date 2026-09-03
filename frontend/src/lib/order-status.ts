type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

export function getOrderStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "CONFIRMED":
      return "info";
    case "SHIPPED":
      return "warning";
    default:
      return "default";
  }
}

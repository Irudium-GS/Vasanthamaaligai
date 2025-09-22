export interface AdminStats {
  totalProducts: number;
  lowStockProducts: number;
  totalOrders: number;
  totalRevenue: number;
}
export interface Order {
  id: number;
  order_number: string;
  total_amount: number;
  status: string;
  created_at: string;
}
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  role: "user" | "admin";
  is_active: number;
  created_at: string;
  updated_at: string;
}

export const getAllOrders = async (): Promise<Order[]> => {
  const res = await fetch('http://localhost/mr_lion/backend/get_order_details.php', {
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
};

export const getAdminStats = async (): Promise<AdminStats> => {
  try {
    const res = await fetch("http://localhost/MR_LION/backend/admin_stats.php", {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Failed to fetch admin stats");
    const data = await res.json();

    // Transform snake_case → camelCase
    return {
      totalProducts: data.total_products,
      lowStockProducts: data.low_stock_products,
      totalOrders: data.total_orders,
      totalRevenue: parseFloat(data.total_revenue) || 0,
    };
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return {
      totalProducts: 0,
      lowStockProducts: 0,
      totalOrders: 0,
      totalRevenue: 0,
    };
  }
};


export const getAllUsers = async (): Promise<User[]> => {
  const res = await fetch("http://localhost/MR_LION/backend/get_user.php", {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to fetch users");
  const data = await res.json();
  if (data.status !== "success") throw new Error(data.message || "Failed to load users");
  return data.users;
};

// ✅ Update user
export const updateUser = async (userData: Partial<User> & { id: number }) => {
  const res = await fetch("http://localhost/MR_LION/backend/update_user.php", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  const data = await res.json();
  if (data.status !== "success") throw new Error(data.message || "Failed to update user");
  return data;
};

// ✅ Delete user
export const deleteUser = async (id: number) => {
  const res = await fetch("http://localhost/MR_LION/backend/delete_auser.php", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  const data = await res.json();
  if (data.status !== "success") throw new Error(data.message || "Failed to delete user");
  return data;
};
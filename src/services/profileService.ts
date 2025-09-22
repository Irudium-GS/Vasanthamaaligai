import axios from 'axios'

export const getUserProfile = async (userId: number) => {
  const formData = new FormData()
  formData.append('user_id', userId.toString())

  // ✅ Append timestamp to prevent caching
  const res = await axios.post(`http://localhost/MR_LION/backend/get_profile.php?ts=${Date.now()}`, formData, { withCredentials: true })
  return res.data
}
export async function getProductById(id: string | number) {
  const res = await fetch(`/api/products/${id}`);
  const data = await res.json();
  return data;
}
export const updateUserProfile = async (userId: number, formDataObj: any) => {
  const formData = new FormData()
  Object.entries(formDataObj).forEach(([key, value]) => {
    formData.append(key, value as string)
  })
  formData.append('id', userId.toString())

  const res = await axios.post('http://localhost/MR_LION/backend/update_profile.php', formData, { withCredentials: true })
  return res.data
}

export const deleteUserAccount = async (userId: number) => {
  const formData = new FormData()
  formData.append('id', userId.toString())

  const res = await axios.post('http://localhost/MR_LION/backend/delete_user.php', formData, { withCredentials: true })
  return res.data
}

import axios from "axios";
import { API_BASE_URL } from "../config/api";

const API_BASE_URL_WITH_PATH = `${API_BASE_URL}/api/journal`;

export const getJournalEntries = async (params = {}) => {
  const res = await axios.get(API_BASE_URL_WITH_PATH, { params, withCredentials: true });
  return res.data;
};

export const createJournalEntry = async (entryData) => {
  const res = await axios.post(API_BASE_URL_WITH_PATH, entryData, { withCredentials: true });
  return res.data.data;
};

export const getJournalEntryById = async (id) => {
  const res = await axios.get(`${API_BASE_URL_WITH_PATH}/${id}`, { withCredentials: true });
  return res.data.data;
};

export const updateJournalEntry = async (id, updateData) => {
  const res = await axios.patch(`${API_BASE_URL_WITH_PATH}/${id}`, updateData, { withCredentials: true });
  return res.data.data;
};

export const deleteJournalEntry = async (id) => {
  const res = await axios.delete(`${API_BASE_URL_WITH_PATH}/${id}`, { withCredentials: true });
  return res.data;
};

export const getJournalCalendar = async (year, month) => {
  const res = await axios.get(`${API_BASE_URL_WITH_PATH}/calendar`, {
    params: { year, month },
    withCredentials: true,
  });
  return res.data.data;
};

export const getJournalAnalytics = async () => {
  const res = await axios.get(`${API_BASE_URL_WITH_PATH}/analytics`, { withCredentials: true });
  return res.data.data;
};

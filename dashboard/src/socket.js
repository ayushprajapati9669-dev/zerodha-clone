import { io } from "socket.io-client";
import { API_BASE_URL } from "./config/api";

const socket = io(API_BASE_URL || undefined, {
      withCredentials: true,

      // AppContext currentUser milne ke baad manually connect karega
      autoConnect: false,

      reconnection: true,

      reconnectionAttempts: Infinity,

      reconnectionDelay: 1000,

      reconnectionDelayMax: 5000,
});

export default socket;
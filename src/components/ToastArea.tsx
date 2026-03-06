import React from "react";

export interface ToastType {
  message: string;
}

interface ToastAreaProps {
  toasts: ToastType[];
}

const ToastArea: React.FC<ToastAreaProps> = ({ toasts }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast, index) => (
        <div key={index} className="toast">
          {toast.message}
        </div>
      ))}
    </div>
  );
};

export default ToastArea;

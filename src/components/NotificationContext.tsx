import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { useGetMyIssuesQuery } from '../redux/apis/issueApi';

const NotificationContext = createContext<any>(null);

export const NotificationProvider = ({ children }: any) => {
  const userData = useSelector((state: RootState) => state.userAuthStore);
  const isAuthenticated = !!(userData && userData.id);
  
  // ✅ ดึงข้อมูลใหม่ทุก 10 วินาทีอัตโนมัติ (Polling)
  const { data } = useGetMyIssuesQuery(undefined, { 
    skip: !isAuthenticated, 
    pollingInterval: 10000 
  });
  
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const previousIssuesRef = useRef<any[]>([]);

  useEffect(() => {
    if (data?.result && isAuthenticated) {
      const currentIssues = data.result;
      
      currentIssues.forEach((issue: any) => {
        const prevIssue = previousIssuesRef.current.find((p) => p.id === issue.id);
        
        // 🔴 แจ้งเตือนเมื่อสถานะเปลี่ยนเป็น Completed หรือ ถูกยกเลิก
        if (prevIssue && prevIssue.status !== issue.status) {
          if (['Completed', 'Cancelled', 'Rejected'].includes(issue.status)) {
            setHasNewNotification(true); 
          }
        }
      });
      previousIssuesRef.current = currentIssues;
    }
  }, [data, isAuthenticated]);

  return (
    <NotificationContext.Provider value={{ hasNewNotification, setHasNewNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
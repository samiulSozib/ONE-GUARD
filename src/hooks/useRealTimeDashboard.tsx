'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { fetchLiveGuards } from '@/store/slices/liveTrackingSlice';
import echo, { LocationUpdateEvent, StatusChangeEvent } from '@/lib/echo';
import { fetchDashboard } from '@/store/slices/dashboardSlice';
import { useAppSelector } from './useAppSelector';

const mapStatus = (status: string): 'online' | 'offline' | 'pending' => {
  switch (status) {
    case 'online':
      return 'online';
    case 'offline':
      return 'offline';
    default:
      return 'pending';
  }
};

export function useRealtimeDashboard() {
  const [isConnected, setIsConnected] = useState(false);
  const dispatch = useAppDispatch();
  const { guards } = useAppSelector((state) => state.liveTracking);

  const onlineCount = guards.filter(g => g.online_status === 'online').length;
  const totalGuards = guards.length;

  useEffect(() => {
    dispatch(fetchLiveGuards({ per_page: 100 }));
    dispatch(fetchDashboard());
  }, [dispatch]);

  useEffect(() => {
    if (!echo) {
      console.warn('Echo not initialized');
      return;
    }

    const channel = echo.channel('live-tracking');

    const handleLocationUpdate = (_event: LocationUpdateEvent) => {
      // Live map state is updated by SocketContext.
    };

    const handleStatusChange = (_event: StatusChangeEvent) => {
      void mapStatus(_event.status);
    };

    const handleConnected = () => {
      setIsConnected(true);
    };

    const handleDisconnected = () => {
      setIsConnected(false);
    };

    const handleError = (error: Error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    channel.listen('.guard.location.updated', handleLocationUpdate);
    channel.listen('.guard.status.changed', handleStatusChange);

    if (echo.connector?.pusher?.connection) {
      echo.connector.pusher.connection.bind('connected', handleConnected);
      echo.connector.pusher.connection.bind('disconnected', handleDisconnected);
      echo.connector.pusher.connection.bind('error', handleError);
    }

    return () => {
      channel.stopListening('.guard.location.updated', handleLocationUpdate);
      channel.stopListening('.guard.status.changed', handleStatusChange);

      if (echo?.connector?.pusher?.connection) {
        echo.connector.pusher.connection.unbind('connected', handleConnected);
        echo.connector.pusher.connection.unbind('disconnected', handleDisconnected);
        echo.connector.pusher.connection.unbind('error', handleError);
      }

      echo?.leaveChannel('live-tracking');
    };
  }, []);

  return { isConnected, onlineCount, totalGuards };
}

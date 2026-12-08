import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import PageLoader from '../../components/layout/PageLoader';
import EmptyState from '../../components/ui/EmptyState';
import { useDemoConsumeMutation, authApi } from '../../features/auth/authApi';

// One-time login link from "Hamma panellarni ochish" (presentation mode).
export default function DemoLoginPage() {
  const [params] = useSearchParams();
  const [consume] = useDemoConsumeMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [failed, setFailed] = useState(false);
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    consume(params.get('token'))
      .unwrap()
      .then(async ({ path }) => {
        await dispatch(authApi.endpoints.me.initiate(undefined, { forceRefetch: true }));
        navigate(path, { replace: true });
      })
      .catch(() => setFailed(true));
  }, [consume, params, navigate, dispatch]);
  if (failed) return <div className="container-x pt-28"><EmptyState title="Havola eskirgan" text="Taqdimot sahifasidan yangi havola oling." action="Kirish sahifasi" onAction={() => navigate('/kirish')} /></div>;
  return <PageLoader full />;
}

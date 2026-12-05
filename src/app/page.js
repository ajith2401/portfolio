import HomeClient from './home/HomeClient';

export const metadata = {
  alternates: {
    canonical: 'https://www.ajithkumarr.com',
  },
};

export default function Page() {
  return <HomeClient />;
}

import { ArrowUpRight, BadgeCheck } from 'lucide-react';
import '../css/AvatarCard.css';
import avatar from '../assets/avatar.jpg';

const awsCredentialUrl = 'https://www.credly.com/badges/60949ad8-07f2-489f-8442-cf50a8a067e9/linked_in_profile';

export default function AvatarCard() {
  return (
    <div className="portrait">
      <img className="avatar-img" src={avatar} alt="Tony Yang" width="640" height="631" fetchpriority="high" />
      <a className="credential" href={awsCredentialUrl} target="_blank" rel="noopener noreferrer">
        <BadgeCheck size={32} aria-hidden="true" />
        <span>AWS Certified<strong>Developer – Associate</strong></span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
  );
}

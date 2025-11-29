import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { MetricSnapshot } from '../metrics/metric-snapshot.entity';

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ unique: true })
  instagram_post_id: string;

  @Column({ type: 'text', nullable: true })
  caption: string;

  @Column()
  media_type: string; // 'IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'

  @Column({ nullable: true })
  media_url: string;

  @Column({ nullable: true })
  permalink: string;

  @Column({ nullable: true })
  thumbnail_url: string;

  @Column({ type: 'timestamp' })
  posted_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => MetricSnapshot, (snapshot) => snapshot.post, {
    cascade: true,
  })
  snapshots: MetricSnapshot[];
}

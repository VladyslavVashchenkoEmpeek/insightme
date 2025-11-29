import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Post } from '../posts/post.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  instagram_user_id: string;

  @Column({ nullable: true })
  instagram_username: string;

  @Column({ type: 'text', nullable: true })
  access_token_encrypted: string; // Stored encrypted for security

  @Column({ type: 'int', default: 0 })
  follower_count: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Post, (post) => post.user, { cascade: true })
  posts: Post[];
}

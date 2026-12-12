import { QuizQuestion } from '../models/course.model';
export const QUIZ: QuizQuestion[] = [
 { q:'A single server is at 100% CPU. Cleanest first scaling step?', options:['Buy a bigger server','Load balancer plus identical stateless servers','Delete the database'], answer:1, explain:'Horizontal scaling behind a load balancer removes the ceiling and the single point of failure.' },
 { q:'Where is a cache hit served from?', options:['Origin database','RAM such as Redis','Client hard disk'], answer:1, explain:'Caches live in memory, avoiding disk and queries entirely.' },
 { q:'What decides which shard a record goes to?', options:['Shard key hash, e.g. user_id','Arrival time','Server name'], answer:0, explain:'Hashing the shard key routes each record deterministically.' },
 { q:'Why put slow work in a queue?', options:['It makes work faster','Instant ack now; workers process async and absorb spikes','It removes workers'], answer:1, explain:'Queues decouple request latency from processing time.' },
 { q:'In Raft, when is an entry committed?', options:['When leader writes it','When a majority quorum stored it','When all nodes agree'], answer:1, explain:'Majority replication makes committed state survive failures.' },
 { q:'Each check takes 2s. Want 10 finished per second. Workers needed?', options:['2','20','1'], answer:1, explain:'Workers = throughput x latency = 10 x 2 = 20 (Little law).' },
 { q:'Consistent hashing mainly fixes what?', options:['Encryption','Mass key reshuffle when a node joins or dies','DNS'], answer:1, explain:'Only neighbouring arcs move when membership changes.' },
 { q:'Authentication vs authorization?', options:['Same thing','Authn = who you are; authz = what you may do','Authz proves identity'], answer:1, explain:'Identity first, permission second, checked on every object.' },
 { q:'Retry storms are prevented by?', options:['Instant retries','Exponential backoff with jitter plus circuit breakers','Bigger timeouts'], answer:1, explain:'Jitter desyncs clients while breakers fail fast.' },
 { q:'News feed celebrity problem solution?', options:['Always fan-out on write','Always fan-out on read','Hybrid: push for normal users, pull for celebrities'], answer:2, explain:'Hybrid by follower count balances write and read cost.' },
 { q:'During a network partition, CAP forces a choice between?', options:['Latency vs throughput','Consistency vs availability','SQL vs NoSQL'], answer:1, explain:'You cannot have both C and A while partitioned.' },
 { q:'Saga compensations are needed because?', options:['Services are slow','There is no global transaction across services','Databases dislike ACID'], answer:1, explain:'Each step needs an inverse action if a later step fails.' },
];

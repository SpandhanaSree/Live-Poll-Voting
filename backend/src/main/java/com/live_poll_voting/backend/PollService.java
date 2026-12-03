
package com.live_poll_voting.backend;

import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PollService {

    private final Map<String, Poll> polls = new ConcurrentHashMap<>();

    public Poll createPoll(String question, List<String> options) {

        if (options.size() < 2 || options.size() > 6) {
            throw new IllegalArgumentException(
                    "Poll must have between 2 and 6 options"
            );
        }

        Set<String> uniqueOptions = new HashSet<>(options);

        if (uniqueOptions.size() != options.size()) {
            throw new IllegalArgumentException(
                    "Duplicate options are not allowed"
            );
        }

        String id = UUID.randomUUID().toString();

        Poll poll = new Poll(id, question, options);

        polls.put(id, poll);

        return poll;
    }

    public Poll getPoll(String id) {

        Poll poll = polls.get(id);

        if (poll == null) {
            throw new NoSuchElementException("Poll not found");
        }

        return poll;
    }


    public Poll vote(String id, String voterId, int optionIndex) {

        Poll poll = getPoll(id);

        synchronized (poll) {

            if (optionIndex < 0 || optionIndex >= poll.getOptions().size()) {
                throw new IllegalArgumentException("Invalid option index");
            }

            if (poll.getVoterIds().contains(voterId)) {
                throw new IllegalStateException("Already voted");
            }

            poll.getVoterIds().add(voterId);

            poll.getVotes()[optionIndex]++;

            return poll;
        }
    }

}

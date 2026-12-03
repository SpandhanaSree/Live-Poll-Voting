
package com.live_poll_voting.backend;

import java.util.List;
import java.util.Set;

public class Poll {

    private String id;
    private String question;
    private List<String> options;
    private int[] votes;
    private Set<String> voterIds;

    public Poll(String id, String question, List<String> options) {
        this.id = id;
        this.question = question;
        this.options = options;
        this.votes = new int[options.size()];
        this.voterIds = new java.util.HashSet<>();
    }

    public String getId() {
        return id;
    }

    public String getQuestion() {
        return question;
    }

    public List<String> getOptions() {
        return options;
    }

    public int[] getVotes() {
        return votes;
    }

    public Set<String> getVoterIds() {
        return voterIds;
    }
}

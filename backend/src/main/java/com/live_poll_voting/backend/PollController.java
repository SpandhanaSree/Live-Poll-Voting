
package com.live_poll_voting.backend;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/polls")
public class PollController {

    private final PollService pollService;

    public PollController(PollService pollService) {
        this.pollService = pollService;
    }

    @PostMapping
    public ResponseEntity<?> createPoll(@RequestBody CreatePollRequest request) {

        Poll poll = pollService.createPoll(
                request.question(),
                request.options()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new CreatePollResponse(
                        poll.getId(),
                        poll.getQuestion(),
                        poll.getOptions()
                ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PollResponse> getPoll(@PathVariable String id) {

        Poll poll = pollService.getPoll(id);

        return ResponseEntity.ok(buildResults(poll));
    }

    @PostMapping("/{id}/vote")
    public ResponseEntity<PollResponse> vote(
            @PathVariable String id,
            @RequestBody VoteRequest request) {

        Poll poll = pollService.vote(
                id,
                request.voterId(),
                request.optionIndex()
        );

        return ResponseEntity.ok(buildResults(poll));
    }

    private PollResponse buildResults(Poll poll) {

        int[] votes = poll.getVotes();

        int totalVotes = 0;

        for (int vote : votes) {
            totalVotes += vote;
        }

        List<ResultItem> results = new ArrayList<>();

        for (int i = 0; i < poll.getOptions().size(); i++) {

            double percent = 0;

            if (totalVotes > 0) {
                percent = Math.round(
                        (votes[i] * 1000.0) / totalVotes
                ) / 10.0;
            }

            results.add(new ResultItem(
                    poll.getOptions().get(i),
                    votes[i],
                    percent
            ));
        }

        return new PollResponse(
                poll.getId(),
                poll.getQuestion(),
                totalVotes,
                results
        );
    }

    public record CreatePollRequest(
            String question,
            List<String> options
    ) {}

    public record VoteRequest(
            String voterId,
            int optionIndex
    ) {}

    public record CreatePollResponse(
            String id,
            String question,
            List<String> options
    ) {}

    public record PollResponse(
            String id,
            String question,
            int totalVotes,
            List<ResultItem> results
    ) {}

    public record ResultItem(
            String option,
            int votes,
            double percent
    ) {}
}

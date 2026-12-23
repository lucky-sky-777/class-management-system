package com.mezon.classmanagement.backend.domain.interest.topic.service;

import com.mezon.classmanagement.backend.common.security.AdministrationAudit;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.InterestExceptionMessage;
import com.mezon.classmanagement.backend.domain.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.request.CreateTopicRequest;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.request.UpdateTopicRequest;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.response.TopicIdResponse;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.response.TopicResponse;
import com.mezon.classmanagement.backend.domain.interest.topic.entity.Topic;
import com.mezon.classmanagement.backend.domain.interest.topic.projection.TopicProjection;
import com.mezon.classmanagement.backend.domain.interest.topic.repository.TopicRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@SuppressWarnings({WarningConstant.UNUSED})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class TopicService {

    TopicRepository topicRepository;
    InterestRepository interestRepository;

    @Transactional(readOnly = true)
    public List<TopicProjection> getAllTopics() {
        return topicRepository.findAllProjectedBy(Sort.by(Sort.Direction.ASC, "name"));
    }

    @Transactional
    @PreAuthorize("@TopicAccess.canManage()")
    public TopicResponse createTopic(CreateTopicRequest createTopicRequest) {
        // Lấy trực tiếp slug từ request
        String slug = createTopicRequest.getSlug();

        // Kiểm tra xem slug đã tồn tại chưa
        throwIfExistsBySlug(slug);

        Topic topic = Topic.builder()
                .name(createTopicRequest.getName())
                .slug(slug)
                .build();

        Topic responseTopic = save(topic);
        AdministrationAudit.record("topic.create", null, responseTopic.getId());

        return TopicResponse.builder()
                .id(responseTopic.getId())
                .name(responseTopic.getName())
                .slug(responseTopic.getSlug())
                .build();
    }

    @Transactional
    @PreAuthorize("@TopicAccess.canManage()")
    public TopicResponse updateTopic(Long topicId, UpdateTopicRequest updateTopicRequest){
        Topic topic = findByIdOrThrow(topicId);

        // Nếu client cập nhật slug mới khác với slug hiện tại -> Kiểm tra xem slug mới đã bị trùng chưa
        if (!topic.getSlug().equals(updateTopicRequest.getSlug())) {
            throwIfExistsBySlug(updateTopicRequest.getSlug());
        }

        topic.setName(updateTopicRequest.getName());
        topic.setSlug(updateTopicRequest.getSlug());

        Topic responseTopic = save(topic);
        AdministrationAudit.record("topic.update", null, responseTopic.getId());

        return TopicResponse.builder()
                .id(responseTopic.getId())
                .name(responseTopic.getName())
                .slug(responseTopic.getSlug())
                .build();
    }

    @Transactional
    @PreAuthorize("@TopicAccess.canManage()")
    public TopicIdResponse deleteTopic(Long topicId) {
        Topic topic = topicRepository.findLockedById(topicId)
                .orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, InterestExceptionMessage.TOPIC_NOT_FOUND));
        interestRepository.removeTopic(topicId);
        topicRepository.delete(topic);
        AdministrationAudit.record("topic.delete", null, topicId);

        return TopicIdResponse.builder()
                .topicId(topic.getId())
                .build();
    }

    @Transactional
    public Topic save(Topic topic) {
        return topicRepository.save(topic);
    }

    @Transactional(readOnly = true)
    public boolean existsBySlug(String slug) {
        return topicRepository.existsBySlug(slug);
    }

    @Transactional(readOnly = true)
    public void throwIfExistsBySlug(String slug) {
        if (existsBySlug(slug)) {
            throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, InterestExceptionMessage.TOPIC_EXISTS);
        }
    }

    @Transactional(readOnly = true)
    public Topic findByIdOrThrow(Long id) {
        return topicRepository
                .findById(id)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, InterestExceptionMessage.TOPIC_NOT_FOUND)
                );
    }
}
